import { describe, expect, it } from 'vitest';
import { DEFAULT_SLOP_CONFIG, buildEffectiveSlopData, ownSlopList, slopListGroups } from '@/domain/slop';

const data = buildEffectiveSlopData(DEFAULT_SLOP_CONFIG, ['gossamer']);
const titles = (search: string) =>
    slopListGroups(data, search).flatMap((group) => group.lists.map((list) => list.title));

describe('the slop lists in Settings', () => {
    it('are phrases, names and patterns; the own words and em dashes stand alone', () => {
        expect(slopListGroups(data).map((group) => group.title)).toEqual(['Phrases', 'Names and places', 'Patterns']);
        expect(titles('')).not.toContain('Your own words');
        expect(titles('')).not.toContain('Em dash');
        expect(ownSlopList(data)).toMatchObject({ title: 'Your own words' });
        expect(ownSlopList(data)?.items).toContain('gossamer');
    });

    it('have a name of their own each, without its source or code words', () => {
        const all = titles('');
        expect(new Set(all).size).toBe(all.length);
        expect(all.filter((title) => /wikipedia|ellipsisprose|rule|cap\b|"|\.\.\./i.test(title))).toEqual([]);
    });

    it('are found by title, whole, and by a word in them, with the words that match', () => {
        const names = slopListGroups(data, 'names and places');
        expect(names).toEqual([]);
        const [byTitle] = slopListGroups(data, 'surnames')[0].lists;
        expect(byTitle.items?.length).toBeGreaterThan(5);
        const byWord = slopListGroups(data, ' ELARA ');
        expect(byWord.map((group) => group.id)).toEqual(['names']);
        for (const list of byWord[0].lists) {
            expect(list.items?.every((item) => item.toLowerCase().includes('elara'))).toBe(true);
        }
        expect(slopListGroups(data, 'no such word at all')).toEqual([]);
    });
});
