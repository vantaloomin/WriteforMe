/**
 * @module domain/slop/slopListGroups
 * The lists of the slop audit as Settings shows them: grouped, and narrowed to a search. The
 * author's own words are a list of their own and em dashes have their own control, so neither is
 * in a group.
 */

import type { SlopCategory, SlopSeverity } from '@/types';
import type { EffectiveSlopData } from './config';

/** The id of the list that starts empty and is the author's. */
export const CUSTOM_SLOP_LIST = 'custom_user';

export interface SlopListEntry {
    id: string;
    title: string;
    severity: SlopSeverity;
    /** The words of the list; null for a pattern, which is a rule and has none. */
    items: string[] | null;
}

export interface SlopListGroup {
    id: 'phrases' | 'names' | 'patterns';
    title: string;
    lists: SlopListEntry[];
}

/** A list is found by its title, and then shown whole, or by its words, and then shown with those. */
function narrow(list: SlopListEntry, query: string): SlopListEntry | null {
    if (!query || list.title.toLowerCase().includes(query)) return list;
    const items = (list.items || []).filter((item) => item.toLowerCase().includes(query));
    return items.length > 0 ? { ...list, items } : null;
}

const asEntry = ({ id, title, severity = 'flag', items }: SlopCategory): SlopListEntry => ({
    id,
    title,
    severity,
    items
});

export function ownSlopList(data: EffectiveSlopData): SlopListEntry | null {
    const own = data.categories.find(({ id }) => id === CUSTOM_SLOP_LIST);
    return own ? asEntry(own) : null;
}

export function slopListGroups(data: EffectiveSlopData, search = ''): SlopListGroup[] {
    const query = search.trim().toLowerCase();
    const ofGroup = (group: string): SlopListEntry[] =>
        data.categories.filter((category) => category.group === group).map(asEntry);
    const rules: SlopListEntry[] = [...data.patterns, ...data.density]
        .filter(({ id }) => id !== 'em_dash')
        .map(({ id, title, severity }) => ({ id, title, severity, items: null }));
    const groups: SlopListGroup[] = [
        { id: 'phrases', title: 'Phrases', lists: ofGroup('prose_style') },
        { id: 'names', title: 'Names and places', lists: ofGroup('names_places') },
        { id: 'patterns', title: 'Patterns', lists: rules }
    ];
    return groups
        .map((group) => ({ ...group, lists: group.lists.flatMap((list) => narrow(list, query) ?? []) }))
        .filter(({ lists }) => lists.length > 0);
}
