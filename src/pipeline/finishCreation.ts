/**
 * @module pipeline/finishCreation
 * Goes on with a story whose creation was stopped after its cast was there: the interviews that
 * are still missing, then the story arc.
 */

import { isInterviewed } from '@/domain/cast';
import { sleepUnlessStopped } from '@/services/llm';
import { isLocalProvider, type CastMember } from '@/types';
import { withInterviews } from './castInterviews';
import { asArray, asString, type PipelineRuntimeContext } from './context';
import { getCharacterDetails } from './continuityCharacterSpawn';
import { reportStepFailure } from './stepNotices';
import { generateStoryArc } from './storyArcGenerator';

type Member = CastMember & Record<string, unknown>;

/** Hosted models take several interviews at once, but not all in the same second. */
const START_GAP_MS = 2000;

async function interviewTheRest(ctx: PipelineRuntimeContext, storyId: string): Promise<void> {
    const names = asArray<Member>(ctx.getStory().cast)
        .filter((member) => !isInterviewed(member))
        .map((member) => member.name);
    if (names.length === 0) return;
    const isLocal = isLocalProvider(ctx.getEffectiveModelConfig('prose')?.provider);
    ctx.setActivePipelineWork?.({
        mode: 'novel',
        phase: 2,
        elementType: 'character',
        characterName: names.length === 1 ? names[0] : undefined,
        title: names[0],
        startedAt: Date.now()
    });
    let done = 0;
    const interview = async (name: string): Promise<void> => {
        const copy = JSON.parse(JSON.stringify(asArray(ctx.getStory().cast))) as Member[];
        await getCharacterDetails(ctx, name, copy);
        // Each one is kept as it comes in, so a stop loses only the ones still running.
        const answered = copy.filter((member) => member.name === name);
        await ctx.updateStoryById(storyId, (prev) => withInterviews(prev, answered));
        done += 1;
        ctx.setLoadingStep(`${done} of ${names.length} done`);
    };
    if (isLocal) {
        for (const name of names) await interview(name);
        return;
    }
    const outcomes = await Promise.allSettled(
        names.map(async (name, index) => {
            if (index > 0) await sleepUnlessStopped(index * START_GAP_MS);
            await interview(name);
        })
    );
    const failed = outcomes.find(
        (outcome): outcome is PromiseRejectedResult => outcome.status === 'rejected'
    );
    if (failed) throw failed.reason;
}

export async function finishCreation(ctx: PipelineRuntimeContext): Promise<void> {
    const storyId = asString(ctx.getStory().id);
    ctx.setLoading(true);
    ctx.setInitializingStoryId?.(storyId);
    try {
        await interviewTheRest(ctx, storyId);
        await generateStoryArc(ctx, ctx.getStory());
    } catch (err) {
        reportStepFailure(ctx, 'Interviews not finished', err);
    } finally {
        ctx.setInitializingStoryId?.(null);
        ctx.setLoading(false);
        ctx.setLoadingStep('');
    }
}
