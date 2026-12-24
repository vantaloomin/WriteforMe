/**
 * @module pipeline/autopilotNextWork
 * What a story still needs, in the order Autopilot does it. The runner does the first thing
 * named here, and the question before a run is worded from it.
 */

import { storyActCount, storySequenceCount } from '@/domain/story';
import { asArray, asOptionalRecord, asRecord, type PipelineStory } from './context';
import { sequenceNeedsPlanning } from './sceneFill';

export type AutopilotWork =
    | { kind: 'bible' | 'arc' | 'acts' | 'sequences' | 'check' | 'done' }
    /** An outline that lost sequences: they are put back blank, then planned like the others. */
    | { kind: 'missingSequences' }
    | { kind: 'scenes'; seqIdx: number }
    | { kind: 'prose'; seqIdx: number; sceneIdx: number };

export const scenesOf = (story: PipelineStory, seqIdx: number): unknown[] =>
    asArray(asRecord(story.scenes)[`${seqIdx}`]);

const isSceneWritten = (story: PipelineStory, seqIdx: number, sceneIdx: number): boolean => {
    const entry = asRecord(story.prose)[`${seqIdx}-${sceneIdx}`];
    return typeof entry === 'string' ? Boolean(entry) : Boolean(asOptionalRecord(entry)?.final);
};

/** Scenes that are in the outline and have no text yet. */
export function plannedScenesLeft(story: PipelineStory): number {
    return asArray(story.sequences).reduce<number>(
        (left, _, seqIdx) =>
            left + scenesOf(story, seqIdx).filter((_scene, i) => !isSceneWritten(story, seqIdx, i)).length,
        0
    );
}

/** Whether the check over the finished story has been done. */
export const isStoryChecked = (story: PipelineStory): boolean =>
    Boolean(asOptionalRecord(story.editorial_harness)?.autopilotCompleted);

/** The first thing the story still needs. `wantsCheck` is the setting for the last check. */
export function nextAutopilotWork(story: PipelineStory, wantsCheck: boolean): AutopilotWork {
    const sequences = asArray(story.sequences);
    const hasBible = Boolean(
        story.status_quo ||
            asArray(story.cast).length > 0 ||
            story.starting_value_state ||
            asArray(story.acts).length > 0 ||
            sequences.length > 0
    );
    if (!hasBible) return { kind: 'bible' };
    if (!story.core_thematic_argument) return { kind: 'arc' };
    if (sequences.length === 0) {
        return { kind: asArray(story.acts).length >= storyActCount(story) ? 'sequences' : 'acts' };
    }
    if (sequences.length < storySequenceCount(story)) return { kind: 'missingSequences' };

    for (let seqIdx = 0; seqIdx < sequences.length; seqIdx++) {
        const scenes = scenesOf(story, seqIdx);
        const sceneIdx = scenes.findIndex((_, i) => !isSceneWritten(story, seqIdx, i));
        if (scenes.length === 0 || (sceneIdx >= 0 && sequenceNeedsPlanning(story, seqIdx))) {
            return { kind: 'scenes', seqIdx };
        }
        if (sceneIdx >= 0) return { kind: 'prose', seqIdx, sceneIdx };
    }
    return { kind: wantsCheck && !isStoryChecked(story) ? 'check' : 'done' };
}
