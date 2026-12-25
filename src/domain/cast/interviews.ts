/**
 * @module domain/cast/interviews
 * Who has been interviewed. A character from a finished creation or from an imported sheet has;
 * one who was waiting when the creation was stopped has not.
 */

export interface InterviewedMember {
    voice_sample?: unknown;
    details?: unknown;
}

export const isInterviewed = (member: InterviewedMember): boolean =>
    Boolean(
        member.voice_sample || (member.details as { deep_profile?: unknown } | null | undefined)?.deep_profile
    );
