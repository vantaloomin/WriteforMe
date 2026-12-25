/**
 * @module domain/story/relationshipEdits
 * Reading and hand-editing what one character feels toward another. A relationship is stored one
 * way, under "<from>-><to>", so Ned's view of Violet and hers of Ned are two records.
 */

import type { Relationship } from '@/types';

export interface RelationshipPair {
    from: string;
    to: string;
}

type Relationships = Record<string, Relationship>;

/** Where a hand edit is filed in a relationship's history. */
export const HAND_EDIT_CHAPTER = 'Your edit';

export const relationshipKey = ({ from, to }: RelationshipPair): string => `${from}->${to}`;

/** The pair to show: the chosen one while both are still in the cast, else the first with a feeling. */
export function pairToShow(
    cast: Array<{ name: string }> | undefined,
    relationships: Relationships | undefined,
    chosen: RelationshipPair | null
): RelationshipPair | null {
    const names = (cast || []).map((member) => member.name);
    if (chosen && names.includes(chosen.from) && names.includes(chosen.to)) return chosen;
    for (const from of names) {
        for (const to of names) {
            if (from !== to && relationships?.[relationshipKey({ from, to })]?.current) return { from, to };
        }
    }
    return null;
}

/** The trust score out of 10, or null where the story never set one. */
export function trustOutOfTen(relationship: Relationship | undefined): number | null {
    const raw = Number.parseInt(String(relationship?.trust_level ?? ''), 10);
    return Number.isFinite(raw) ? Math.min(10, Math.max(1, raw)) : null;
}

/** Sets the feeling, keeping the pair's trust, tension and history, and files the edit in the history. */
export function withFeeling(
    relationships: Relationships | undefined,
    pair: RelationshipPair,
    feeling: string
): Relationships {
    const key = relationshipKey(pair);
    const before = relationships?.[key];
    return {
        ...relationships,
        [key]: {
            ...before,
            current: feeling,
            history: [...(before?.history || []), { chapter: HAND_EDIT_CHAPTER, change: feeling }]
        }
    };
}

/** Empties the history and keeps the feeling. */
export function withoutHistory(
    relationships: Relationships | undefined,
    pair: RelationshipPair
): Relationships {
    const key = relationshipKey(pair);
    const before = relationships?.[key];
    return before ? { ...relationships, [key]: { ...before, history: [] } } : { ...relationships };
}
