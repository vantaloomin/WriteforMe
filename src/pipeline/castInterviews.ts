/**
 * @module pipeline/castInterviews
 * Puts what an interview said into the cast, for interviews after the creation of a story.
 */

import { isCastFieldLocked, type LockableCastField } from '@/domain/cast';
import type { CastMember } from '@/types';
import { asArray, asRecord, asString, type PipelineStory } from './context';

type Member = CastMember & Record<string, unknown>;

/** The story with what each interview gave its character. What the author wrote or locked stays. */
export function withInterviews(story: PipelineStory, interviewed: readonly Member[]): PipelineStory {
    const cast = asArray<Member>(story.cast).map((member) => {
        const answered = interviewed.find((other) => other.name === member.name);
        if (!answered) return member;
        const details = asRecord(member.details);
        const added = asRecord(answered.details);
        const isLocked = (field: LockableCastField) => isCastFieldLocked(story, member, field);
        const referenceText = isLocked('reference_text')
            ? member.reference_text
            : answered.reference_text || member.reference_text;
        return {
            ...member,
            voice_sample: member.voice_sample || answered.voice_sample,
            ...(referenceText ? { reference_text: referenceText } : {}),
            vocal_cadence: isLocked('vocal_cadence')
                ? member.vocal_cadence
                : answered.vocal_cadence || member.vocal_cadence,
            core_desire: isLocked('core_desire')
                ? member.core_desire
                : member.core_desire || answered.core_desire,
            details: {
                ...details,
                history: asString(details.history) || asString(added.history),
                deep_profile: asString(details.deep_profile) || asString(added.deep_profile)
            }
        };
    });
    return { ...story, cast };
}
