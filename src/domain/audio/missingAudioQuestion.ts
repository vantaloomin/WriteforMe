/**
 * @module domain/audio/missingAudioQuestion
 * What is asked before an MP3 is put together from fewer scenes than the outline has.
 */

import type { SequenceAudioPlanResult, StoryAudioExportPlan } from './voiceProfileTypes';

export interface MissingAudioQuestion {
    title: string;
    message: string;
    confirmLabel: string;
    /** Set when the missing scenes can be recorded first: this button leaves them out. */
    secondaryLabel?: string;
}

const inWords = (names: string[]): string =>
    names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/** "scene 1.2", "scenes 1.2 and 1.3" */
const counted = (what: string, names: string[]): string => `${what}${names.length === 1 ? '' : 's'} ${inWords(names)}`;

/** Three numbers or more in a row are told as "2 to 5". */
function runsOf(numbers: number[]): string[] {
    const runs: number[][] = [];
    for (const number of numbers) {
        const run = runs[runs.length - 1];
        if (run && run[run.length - 1] === number - 1) run.push(number);
        else runs.push([number]);
    }
    return runs.flatMap((run) => (run.length > 2 ? [`${run[0]} to ${run[run.length - 1]}`] : run.map(String)));
}

/** `toRecord` holds the places of the missing scenes that have text. */
export function askAboutSequenceGaps(plan: SequenceAudioPlanResult, toRecord: number[]): MissingAudioQuestion {
    const name = (sceneIdx: number) => `${plan.seqNum}.${sceneIdx + 1}`;
    const has = `Sequence ${plan.seqNum} has audio for ${plan.coveredSceneIndices.length} of ${plan.totalScenes} scenes.`;
    const unwritten = plan.missingIndices.filter((sceneIdx) => !toRecord.includes(sceneIdx)).map(name);
    const noText = unwritten.length
        ? ` ${counted('Scene', unwritten)} ${unwritten.length === 1 ? 'has' : 'have'} no text yet.`
        : '';
    if (toRecord.length === 0) {
        return {
            title: `Download sequence ${plan.seqNum} with scenes missing?`,
            message: `${has}${noText}`,
            confirmLabel: 'Download'
        };
    }
    return {
        title: toRecord.length === 1 ? 'Record the missing scene first?' : 'Record the missing scenes first?',
        message: `${has} Missing: ${inWords(toRecord.map(name))}.${noText}`,
        confirmLabel: 'Record and download',
        secondaryLabel: toRecord.length === 1 ? 'Download without it' : 'Download without them'
    };
}

export function askAboutStoryGaps(plan: StoryAudioExportPlan): MissingAudioQuestion {
    const scenes = plan.seqPlans
        .filter((sequence) => sequence.items.length > 0)
        .flatMap(({ seqNum, missingIndices }) => missingIndices.map((sceneIdx) => `${seqNum}.${sceneIdx + 1}`));
    const sequences = plan.seqPlans.filter((sequence) => sequence.items.length === 0).map(({ seqNum }) => seqNum);
    const missing = [
        ...(scenes.length ? [counted('scene', scenes)] : []),
        ...(sequences.length === 1 ? [`sequence ${sequences[0]}`] : []),
        ...(sequences.length > 1 ? [`sequences ${inWords(runsOf(sequences))}`] : [])
    ].join(', ');
    return {
        title: 'Download the story with scenes missing?',
        message: `${plan.coveredSceneCount} of ${plan.totalOutlinedScenes} scenes have audio. Missing: ${missing}.`,
        confirmLabel: 'Download'
    };
}
