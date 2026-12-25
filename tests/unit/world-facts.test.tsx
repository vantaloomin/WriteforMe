import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    canonFacts,
    canonName,
    createEmptyUnifiedMemory,
    renamedTopic,
    splitStatusQuoChunksWithTopics
} from '@/domain/memory';
import { useCanonEditors, type FactForm } from '@/hooks';
import type { CanonEntry, UnifiedStoryMemory } from '@/types';
import { InspectorView, type MemorySearchResult } from '@/views/inspector/InspectorView';

const fact = (change: Partial<CanonEntry> = {}): CanonEntry => ({
    id: 'canon_1',
    topic: 'Harbour law',
    statement: 'Curfew at dusk.',
    entity_ids: ['world_main'],
    category: 'general',
    scope: 'global',
    authority: 'user_canon',
    salience: 0.8,
    created_coord: '0.0',
    valid_from_coord: '0.0',
    parent_canon_id: null,
    status: 'active',
    ...change
});

describe('what a fact says of itself', () => {
    it('keeps quiet about a planned fact that is true from the start', () => {
        expect(canonFacts(fact())).toEqual([]);
        expect(canonFacts(fact({ valid_from_coord: '1.1' }))).toEqual([]);
    });

    it('names the kind, the source and a later start', () => {
        expect(canonFacts(fact({ category: 'world_rule', valid_from_coord: '2.3' }))).toEqual([
            'Rule',
            'True from Scene 2.3'
        ]);
        expect(
            canonFacts(fact({ authority: 'prose_derived', created_coord: '1.4', valid_from_coord: '1.4' }))
        ).toEqual(['From Scene 1.4']);
        expect(canonFacts(fact({ id: 'canon_imp_1', doc_title: 'Harbour notes' }))).toEqual([
            'From Harbour notes'
        ]);
        expect(canonFacts(fact({ id: 'canon_ui_1' }))).toEqual(['Added by you']);
        expect(canonFacts(fact({ user_edited: true, doc_title: 'Harbour notes' }))).toEqual([
            'Edited by you'
        ]);
    });

    it('calls a part of the opening situation by its own heading and keeps its mark on a rename', () => {
        const part = fact({ topic: 'Status Quo — Rules & Norms (2)' });
        expect(canonName(part)).toBe('Rules & Norms');
        expect(renamedTopic(part, 'Rules & Norms')).toBe('Status Quo — Rules & Norms (2)');
        expect(renamedTopic(part, 'House rules')).toBe('Status Quo — House rules');
        expect(renamedTopic(fact(), 'Harbour rules')).toBe('Harbour rules');
    });
});

describe('the opening situation', () => {
    const rule = (word: string): string =>
        `${word} must be paid before the gate is lifted for any boat at all. `.repeat(4).trim();

    it('keeps short paragraphs about one thing in one fact', () => {
        const parts = splitStatusQuoChunksWithTopics(
            [rule('Toll'), rule('Salt'), rule('Rope'), rule('Tar')].join('\n\n')
        );
        expect(parts).toHaveLength(2);
        expect(parts[0].statement).toContain('Toll must be paid');
        expect(parts[0].statement).toContain('Rope must be paid');
        expect(parts.every((part) => part.statement.length <= 900)).toBe(true);
    });

    it('gives a paragraph with its own heading its own fact', () => {
        const parts = splitStatusQuoChunksWithTopics(
            [rule('Toll'), `Gate duty:\n${rule('Salt')}`, rule('Rope'), rule('Tar')].join('\n\n')
        );
        expect(parts.map((part) => part.topic)).toEqual([
            'Status Quo — Rules and norms',
            'Status Quo — Gate duty'
        ]);
    });
});

describe('useCanonEditors', () => {
    const setup = (entries: CanonEntry[]) => {
        let story: { memory: UnifiedStoryMemory; [key: string]: unknown } = {
            memory: { ...createEmptyUnifiedMemory(), canon_entries: entries },
            sequences: [{ number: 1, title: 'Arrival' }],
            scenes: {
                0: [
                    { number: 1, title: 'The pier' },
                    { number: 2, title: 'The gate' }
                ]
            }
        };
        const forms: FactForm[] = [];
        const refile = vi.fn();
        const deleteEntry = vi.fn();
        const editors = useCanonEditors({
            story,
            setStory: (change) => {
                story = change(story);
            },
            openForm: (form) => forms.push(form),
            deleteEntry,
            refile
        });
        return { editors, forms, refile, deleteEntry, entries: () => story.memory.canon_entries };
    };

    it('adds a fact and files it for the search', () => {
        const world = setup([]);
        world.editors.addEntry();
        world.forms[0].onSubmit({
            name: ' Gate toll ',
            statement: 'Two coins.',
            category: 'world_rule',
            from: '1.2'
        });
        expect(world.entries()).toHaveLength(1);
        expect(world.entries()[0]).toMatchObject({
            topic: 'Gate toll',
            statement: 'Two coins.',
            category: 'world_rule',
            valid_from_coord: '1.2',
            authority: 'user_canon'
        });
        expect(world.refile).toHaveBeenCalledTimes(1);
    });

    it('shows when the fact starts to be true and makes a reworded one the writer’s own', () => {
        const world = setup([fact({ authority: 'prose_derived', valid_from_coord: '1.2' })]);
        world.editors.editEntry(world.entries()[0]);
        const form = world.forms[0];
        const from = form.fields.find((field) => field.key === 'from');
        expect(from?.defaultValue).toBe('1.2');
        expect(
            from?.options?.map((option) => (typeof option === 'string' ? option : option.value))
        ).toContain('1.2');

        form.onSubmit({
            name: 'Harbour law',
            statement: 'Curfew at dusk.',
            category: 'culture',
            from: '1.2'
        });
        expect(world.entries()[0]).toMatchObject({ category: 'culture', authority: 'prose_derived' });

        form.onSubmit({
            name: 'Harbour law',
            statement: 'Curfew at nine.',
            category: 'culture',
            from: '1.2'
        });
        expect(world.entries()[0]).toMatchObject({
            statement: 'Curfew at nine.',
            authority: 'user_canon',
            user_edited: true
        });
    });

    it('deletes from the form', () => {
        const world = setup([fact()]);
        world.editors.editEntry(world.entries()[0]);
        world.forms[0].onRemove?.();
        expect(world.deleteEntry).toHaveBeenCalledWith('canon_1');
    });
});

describe('the Memory page', () => {
    let host: HTMLElement;
    let root: Root;
    const render = (node: ReactNode) => act(() => root.render(node));

    beforeEach(() => {
        (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
        host = document.createElement('div');
        document.body.appendChild(host);
        root = createRoot(host);
    });
    afterEach(() => {
        act(() => root.unmount());
        host.remove();
    });

    const page = (results: MemorySearchResult[], isInspectorMode = false) => (
        <InspectorView
            view="inspector"
            setView={vi.fn()}
            story={{ cast: [], lore: [], sequences: [] }}
            isInspectorMode={isInspectorMode}
            selectedSequence={0}
            selectedScene={0}
            worldPrimer={null}
            ragTestQuery="who holds the gate"
            setRagTestQuery={vi.fn()}
            ragTestLoading={false}
            ragTestResults={results}
            handleRagTest={vi.fn()}
            isRebuilding={false}
            rebuildSearch={vi.fn()}
        />
    );

    it('says nothing before a search and one line when nothing is found', async () => {
        render(page([]));
        expect(host.textContent).not.toContain('Nothing found');
        await act(async () => {
            host.querySelector('form')?.dispatchEvent(
                new Event('submit', { bubbles: true, cancelable: true })
            );
        });
        expect(host.textContent).toContain('Nothing found for “who holds the gate”.');
    });

    it('shows a fact with its source, and the ranking only in inspector mode', () => {
        const found = {
            score: 0.81,
            entry: fact({ doc_title: 'Harbour notes' }),
            metadata: { denseScore: 0.81 }
        };
        render(page([found]));
        expect(host.textContent).toContain('Harbour law');
        expect(host.textContent).toContain('From Harbour notes');
        expect(host.textContent).not.toContain('0.81');
        render(page([found], true));
        expect(host.textContent).toContain('0.81');
    });
});
