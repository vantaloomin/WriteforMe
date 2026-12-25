/**
 * @module domain/story/sceneBeats
 * The beats of a scene planned by an older version. New scenes have none, and nothing reads them
 * when a scene is written, so they are shown and not changed.
 */

import type { BeatItem } from '@/types';
import { note, str, type PlanEntry } from './planParts';

/** A field with nothing in it was stored as a dash. */
const said = (value: unknown): string => (str(value) === '—' ? '' : str(value));

function turningPoint({ beat_structure: structure, pivot }: BeatItem): string {
    if (structure && typeof structure === 'object') {
        const { pivot: turn, start } = structure as Record<string, unknown>;
        return said(turn) || said(start);
    }
    return said(pivot) || said(structure);
}

export function sceneBeats(stored: unknown): PlanEntry[] {
    const beats = Array.isArray(stored) ? (stored as BeatItem[]) : [];
    return beats.map((beat) => {
        const reaction = said(beat.reaction) || said(beat.char_B_reaction);
        return {
            heading: [said(beat.initiator), said(beat.reactor)].filter(Boolean).join(' and '),
            text:
                said(beat.action) ||
                said(beat.char_A_action) ||
                // The whole line, as it was before a beat had an action and a reaction.
                (reaction ? '' : said(beat.description) || said(beat.action_description)),
            notes: [
                ...note('Reaction', reaction),
                ...note('What must happen', said(beat.anchor)),
                ...note('Turning point', turningPoint(beat)),
                ...note('What changes', said(beat.emotional_shift)),
                ...note('Who gains', said(beat.power_shift))
            ]
        };
    });
}
