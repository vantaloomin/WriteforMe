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
const counted = (what: string, names: string[]): string =>
    `${what}${names.length === 1 ? '' : 's'} ${inWords(names)}`;

/** Scenes of one sequence by their numbers; '' for none. */
export const scenesInWords = (seqNum: number, sceneIndices: number[]): string =>
    sceneIndices.length
        ? counted(
              'scene',
              sceneIndices.map((sceneIdx) => `${seqNum}.${sceneIdx + 1}`)
          )
        : '';

/** Three numbers or more in a row are told as "2 to 5". */
function runsOf(numbers: number[]): string[] {
    const runs: number[][] = [];
    for (const number of numbers) {
        const run = runs[runs.length - 1];
        if (run && run[run.length - 1] === number - 1) run.push(number);
        else runs.push([number]);
    }
    return runs.flatMap((run) =>
        run.length > 2 ? [`${run[0]} to ${run[run.length - 1]}`] : run.map(String)
    );
}

/** `toRecord` holds the places of the missing scenes that have text. */
export function askAboutSequenceGaps(
    plan: SequenceAudioPlanResult,
    toRecord: number[]
): MissingAudioQuestion {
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

/** Sequences without scenes are named only when nothing else is missing: no audio can exist for them. */
export function askAboutStoryGaps(plan: StoryAudioExportPlan): MissingAudioQuestion {
    const title = 'Download the story with scenes missing?';
    const confirmLabel = 'Download';
    const numbersOf = (sequences: SequenceAudioPlanResult[]) => runsOf(sequences.map(({ seqNum }) => seqNum));
    const withScenes = plan.seqPlans.filter(({ totalScenes }) => totalScenes > 0);
    const scenes = withScenes
        .filter(({ items }) => items.length > 0)
        .flatMap(({ seqNum, missingIndices }) =>
            missingIndices.map((sceneIdx) => `${seqNum}.${sceneIdx + 1}`)
        );
    const silent = withScenes.filter(({ items }) => items.length === 0);
    const missing = [
        ...(scenes.length ? [counted('scene', scenes)] : []),
        ...(silent.length
            ? [`${silent.length === 1 ? 'sequence' : 'sequences'} ${inWords(numbersOf(silent))}`]
            : [])
    ].join(', ');
    if (!missing) {
        const unplanned = plan.seqPlans.filter(({ totalScenes }) => totalScenes === 0);
        const which = `${unplanned.length === 1 ? 'Sequence' : 'Sequences'} ${inWords(numbersOf(unplanned))}`;
        const message = `${which} ${unplanned.length === 1 ? 'has' : 'have'} no scenes yet.`;
        return { title: 'Download the story so far?', message, confirmLabel };
    }
    const covered = plan.coveredSceneCount;
    return {
        title,
        message: `${covered} of ${plan.totalOutlinedScenes} scenes ${covered === 1 ? 'has' : 'have'} audio. Missing: ${missing}. Audio Autopilot records those that have text.`,
        confirmLabel
    };
}
