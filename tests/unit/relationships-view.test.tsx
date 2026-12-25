/**
 * @module tests/unit/relationships-view
 * The Dynamics page: which pair is shown, how a feeling is added, and what a hand edit keeps.
 */

import { act, createRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pairToShow, trustOutOfTen, withFeeling, withoutHistory } from '@/domain/story';
import {
    RelationshipsView,
    type RelationshipsOpenFormOptions,
    type RelationshipsStory
} from '@/views/relationships';
import type { RelationshipPair } from '@/domain/story';

const CAST = [{ name: 'Mara' }, { name: 'Elias' }, { name: 'Dov' }];
const STORED = {
    'Mara->Elias': {
        current: 'Open hostility',
        hidden_tension: 'He sold the boat',
        trust_level: 2,
        history: [{ chapter: 'Act 1', change: 'They met' }]
    }
};

describe('relationship edits', () => {
    it('shows the chosen pair, else the first with a feeling, else none', () => {
        expect(pairToShow(CAST, STORED, null)).toEqual({ from: 'Mara', to: 'Elias' });
        expect(pairToShow(CAST, STORED, { from: 'Dov', to: 'Mara' })).toEqual({ from: 'Dov', to: 'Mara' });
        expect(pairToShow(CAST, STORED, { from: 'Gone', to: 'Mara' })).toEqual({ from: 'Mara', to: 'Elias' });
        expect(pairToShow(CAST, {}, null)).toBeNull();
        expect(pairToShow(undefined, undefined, null)).toBeNull();
    });

    it('keeps trust, tension and history when a feeling is rewritten', () => {
        const pair = { from: 'Mara', to: 'Elias' };
        const next = withFeeling(STORED, pair, 'Uneasy truce')['Mara->Elias'];
        expect(next).toMatchObject({
            current: 'Uneasy truce',
            trust_level: 2,
            hidden_tension: 'He sold the boat'
        });
        expect(next.history).toEqual([
            { chapter: 'Act 1', change: 'They met' },
            { chapter: 'Your edit', change: 'Uneasy truce' }
        ]);
        expect(withoutHistory(STORED, pair)['Mara->Elias']).toMatchObject({
            current: 'Open hostility',
            history: []
        });
        expect(withoutHistory({}, pair)).toEqual({});
    });

    it('does not invent a trust score', () => {
        expect(trustOutOfTen({ trust_level: '7' })).toBe(7);
        expect(trustOutOfTen({ trust_level: 40 })).toBe(10);
        expect(trustOutOfTen({})).toBeNull();
        expect(trustOutOfTen(undefined)).toBeNull();
    });
});

describe('Dynamics page', () => {
    let container: HTMLDivElement;
    let root: Root;
    const openFormModal = vi.fn<(opts: RelationshipsOpenFormOptions) => void>();
    const requestConfirm = vi.fn();
    const setView = vi.fn();
    const showToast = vi.fn();
    const setMatrixView = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });
    afterEach(() => {
        act(() => root.unmount());
        container.remove();
    });

    function Page({ start, layout }: { start: RelationshipsStory; layout: string }) {
        const [story, setStory] = useState(start);
        const [pair, setPair] = useState<RelationshipPair | null>(null);
        return (
            <RelationshipsView
                view="relationships"
                setView={setView}
                story={story}
                setStory={setStory}
                isInspectorMode={false}
                selectedSequence={null}
                selectedScene={null}
                loadedImages={{}}
                matrixView={layout}
                setMatrixView={setMatrixView}
                matrixScroll={{ left: false, right: false }}
                matrixScrollRef={createRef<HTMLDivElement>()}
                measureMatrixScroll={vi.fn()}
                selectedPair={pair}
                setSelectedPair={setPair}
                openFormModal={openFormModal}
                requestConfirm={requestConfirm}
                showToast={showToast}
            />
        );
    }
    const mount = (start: RelationshipsStory, layout = 'grid') =>
        act(() => root.render(<Page start={start} layout={layout} />));
    const details = () => container.querySelector('section[aria-label^="How "]');
    const button = (find: (b: HTMLButtonElement) => boolean) =>
        Array.from(container.querySelectorAll('button')).find(find)!;

    it('opens on the first pair with a feeling, without a heart on it', () => {
        mount({ cast: CAST, relationships: STORED });
        expect(details()?.getAttribute('aria-label')).toBe('How Mara sees Elias');
        expect(details()?.textContent).toContain('He sold the boat');
        expect(details()?.textContent).toContain('2 out of 10');
        expect(container.querySelector('.lucide-heart')).toBeNull();
        expect(container.textContent).not.toMatch(/matrix|directional|diagonal|milestone/i);
    });

    it.each(['grid', 'list'])('asks for the feeling of an empty pair in the %s, then shows it', (layout) => {
        mount({ cast: CAST.slice(0, 2), relationships: STORED }, layout);
        const add = button((b) => /Add$/.test(b.textContent || '') && b.closest('tr, section') !== null);
        act(() => add.click());
        const form = openFormModal.mock.calls[0][0];
        expect(form.title).toBe('How Elias sees Mara');
        act(() => form.onSubmit?.({ feeling: ' Guilt ' }));
        expect(details()?.getAttribute('aria-label')).toBe('How Elias sees Mara');
        expect(details()?.textContent).toContain('Guilt');
        expect(details()?.textContent).not.toContain('out of 10');
    });

    it('refuses a relationship with oneself and keeps the rest when one is added again', () => {
        mount({ cast: CAST, relationships: STORED });
        act(() => button((b) => b.textContent?.trim() === 'Add relationship').click());
        const form = openFormModal.mock.calls[0][0];
        act(() => form.onSubmit?.({ from: 'Mara', to: 'Mara', feeling: 'Pride' }));
        expect(showToast).toHaveBeenCalledWith('Choose two different characters.', 'warning');
        act(() => form.onSubmit?.({ from: 'Mara', to: 'Elias', feeling: 'Uneasy truce' }));
        expect(details()?.textContent).toContain('Uneasy truce');
        expect(details()?.textContent).toContain('He sold the boat');
        expect(details()?.textContent).toContain('They met');
    });

    it('asks before the history goes, and the button goes with it', () => {
        mount({ cast: CAST, relationships: STORED });
        act(() => button((b) => b.textContent === 'Clear history').click());
        act(() => requestConfirm.mock.calls[0][0].onConfirm());
        expect(details()?.textContent).toContain('Open hostility');
        expect(details()?.textContent).not.toContain('They met');
        expect(button((b) => b.textContent === 'Clear history')).toBeUndefined();
    });

    it('switches layout, and sends a cast of one to the Cast page', () => {
        mount({ cast: CAST, relationships: STORED });
        const list = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="radio"]')).find(
            (radio) => radio.value === 'list'
        )!;
        act(() => list.click());
        expect(setMatrixView).toHaveBeenCalledWith('list');
        act(() => root.unmount());
        root = createRoot(container);
        mount({ cast: CAST.slice(0, 1) });
        act(() => button((b) => b.textContent === 'Open Cast').click());
        expect(setView).toHaveBeenCalledWith('cast');
    });
});
