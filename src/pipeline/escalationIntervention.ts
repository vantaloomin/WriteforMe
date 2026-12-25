/**
 * @module pipeline/escalationIntervention
 * What happens when no try passed the checks. Autopilot keeps the last version that can be read.
 * Otherwise the author is asked: keep it, write it again, or give it up.
 */

import { RETRY_LIMITS, tierWork } from '@/config';
import { ModelStopError } from '@/services/llm';
import { extractTag } from '@/utils';
import type { PipelineRuntimeContext } from './context';
import type { EscalationCharacterBrief, EscalationResult } from './escalationTypes';

export async function handleEscalationExhausted<TParsed>(args: {
    ctx: PipelineRuntimeContext;
    tierName: string;
    chunkPrefix: string;
    deviationReasons: string[];
    lastCritique: string;
    lastGenOutput: string;
    lastParsedData: TParsed | null;
    spawnedBriefs: EscalationCharacterBrief[];
    parserFn: ((raw: string) => TParsed) | undefined;
    isAutopilot: boolean;
    retry: () => Promise<EscalationResult<TParsed>>;
}): Promise<EscalationResult<TParsed>> {
    const {
        ctx,
        tierName,
        chunkPrefix,
        deviationReasons,
        lastCritique,
        lastGenOutput,
        lastParsedData,
        spawnedBriefs,
        parserFn,
        isAutopilot,
        retry
    } = args;
    console.error(`${tierName}: no version passed. Last reasons:`, deviationReasons);
    const work = tierWork(tierName);
    const kept: EscalationResult<TParsed> | null = lastParsedData && {
        genOutput: lastGenOutput,
        parsedData: lastParsedData,
        spawnedBriefs
    };
    /** The last text of a scene, which then says that the reviewer still objects. */
    const keptWithObjections = (): EscalationResult<TParsed> => ({
        genOutput: lastGenOutput,
        parsedData: {
            prose: extractTag(lastGenOutput, 'prose_text') || lastGenOutput
        } as unknown as TParsed,
        failed: true,
        critique: lastCritique,
        spawnedBriefs
    });
    const keepsAnyText = tierName === 'Writing Agent';

    ctx.logPipelineValidation(`${tierName} Out of Tries${chunkPrefix}`, false, deviationReasons, null, {
        tierName,
        attempt: RETRY_LIMITS.escalationMaxAttempts,
        maxAttempts: RETRY_LIMITS.escalationMaxAttempts,
        errors: deviationReasons,
        errorDetails: lastCritique,
        actionTaken: !isAutopilot
            ? 'You were asked what to do with the last version.'
            : kept || keepsAnyText
              ? 'Autopilot kept the last version.'
              : 'No version could be read, so nothing was kept.'
    });

    if (isAutopilot) {
        if (!kept && !keepsAnyText) {
            throw new Error(`No version of ${work} could be read. The Author's Log has the answers.`);
        }
        ctx.showToast(`Kept the last version of ${work}, which did not pass the checks`, 'warning', {
            goTo: 'logs'
        });
        return kept || keptWithObjections();
    }

    const parse = parserFn ?? ((raw: string) => ({ raw, genOutput: raw }) as unknown as TParsed);
    let lastVersion: TParsed | null = null;
    try {
        lastVersion = parse(lastGenOutput);
    } catch {
        // The dialog says so, and does not offer to keep it.
    }
    ctx.setLoadingStep('Waiting for your answer');
    return new Promise<EscalationResult<TParsed>>((resolve, reject) => {
        ctx.setInterventionState({
            isOpen: true,
            tierName,
            deviationReasons,
            rawOutput: lastGenOutput,
            canKeep: Boolean(lastVersion),
            onResolve: (action) => {
                ctx.setInterventionState((prev) => ({ ...prev, isOpen: false }));
                if (action === 'accept' && lastVersion) {
                    resolve({ genOutput: lastGenOutput, parsedData: lastVersion, spawnedBriefs });
                } else if (action === 'retry') {
                    ctx.setLoadingStep('Trying again');
                    retry().then(resolve, reject);
                } else if (keepsAnyText) {
                    resolve(keptWithObjections());
                } else {
                    // The author ended the step, as a press on Stop does.
                    reject(new ModelStopError(`You discarded ${work}.`));
                }
            }
        });
    });
}
