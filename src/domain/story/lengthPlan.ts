/**
 * @module domain/story/lengthPlan
 * How long the book is planned to be and what that means for the next scenes, in one or two sentences.
 */

import type { Story } from '@/types';
import type { SequenceLengthPlan } from './bookLengthSpecs';
import { LENGTH_CONTROL } from './bookLengthSpecs';
import { storySequenceCount } from './form';
import { isSceneWritten } from './nextStep';
import { computeSequenceLengthPlan, sceneCountRange } from './novelLengthCalculator';
import { computeSceneWordTarget } from './sceneWordTargetPlanner';

type StoryWithPlans = Partial<Story> & Record<string, unknown>;

/** The first place without text; `scene` is null while the sequence has no scenes. */
function nextPlace(story: StoryWithPlans): { sequence: number; scene: number | null } | null {
    const scenes = (story.scenes || {}) as Record<string, unknown[]>;
    for (let sequence = 0; sequence < storySequenceCount(story); sequence++) {
        const planned = scenes[String(sequence)] || [];
        if (planned.length === 0) return { sequence, scene: null };
        const scene = planned.findIndex((_, i) => !isSceneWritten(story as never, { sequence, scene: i }));
        if (scene >= 0) return { sequence, scene };
    }
    return null;
}

/** "80,000 words planned. Sequence 4 is next: 10 to 11 scenes of about 1,900 words." */
export function lengthPlanSentence(story: StoryWithPlans): string {
    const words = Number(story.target_word_count) || LENGTH_CONTROL.DEFAULT_TARGET_WORDS;
    const planned = `${words.toLocaleString()} words planned.`;
    const next = nextPlace(story);
    if (!next) return planned;

    const { sequence, scene } = next;
    const perScene = `about ${computeSceneWordTarget(story, sequence, scene ?? 0).targetWords.toLocaleString()} words`;
    const stored = (story.length_control as { sequences?: SequenceLengthPlan[] } | undefined)?.sequences?.[sequence];
    const plan = stored || computeSequenceLengthPlan(story, sequence);
    const what =
        scene === null
            ? `Sequence ${sequence + 1} is next: ${sceneCountRange(plan.rangeMin, plan.rangeMax).replace('–', ' to ')} of ${perScene}.`
            : `The next scene gets ${perScene}.`;
    const drift =
        plan.multiplier < 0.95
            ? ' The book is running long, so the rest is planned shorter.'
            : plan.multiplier > 1.05
              ? ' The book is running short, so the rest is planned longer.'
              : '';
    return `${planned} ${what}${drift}`;
}
