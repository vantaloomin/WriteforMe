import 'fake-indexeddb/auto';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EditModal } from '@/components';
import { insertSceneAt, locateScene, markProseMoved, SCENE_MOVED_REASON, type SceneEditableStory } from '@/domain/story';
import { useProseEditor, type ProseEditor } from '@/hooks/useProseEditor';
import { storyStore } from '@/services/storage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type TestStory = SceneEditableStory & { id: string };

const makeStory = (): TestStory => ({
    id: 's1',
    sequences: [{ number: 1 }],
    scenes: {
        '0': [
            { number: '1.1', title: 'Arrival' },
            { number: '1.2', title: 'Storm' }
        ]
    } as never,
    prose: { '0-0': { final: 'She arrived.' }, '0-1': { final: 'It rained.' } }
});

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(storyStore, 'saveStory').mockResolvedValue(undefined as never);
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
});
afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

function mountEditor() {
    const storyRef = { current: makeStory() };
    const toasts: { message: string; onAction?: () => void }[] = [];
    let editor: ProseEditor | null = null;
    let sceneIdx = 0;
    function Probe() {
        editor = useProseEditor<TestStory>({
            story: storyRef.current,
            seqIdx: 0,
            sceneIdx,
            storyRef,
            setStory: (updater) => {
                storyRef.current = updater(storyRef.current);
            },
            showToast: (message, _type, options) => toasts.push({ message, onAction: options?.onAction })
        });
        return null;
    }
    const render = () => act(() => root.render(<Probe />));
    render();
    return {
        editor: () => editor!,
        text: (key: string) => (storyRef.current.prose?.[key] as { final?: string } | undefined)?.final,
        toasts,
        storyRef,
        type: (text: string) => act(() => editor!.setDraft(text)),
        openScene: (next: number) => {
            sceneIdx = next;
            render();
        }
    };
}

describe('useProseEditor', () => {
    it('saves what is typed once the author pauses, and says so', () => {
        const h = mountEditor();
        act(() => h.editor().open('She arrived.'));
        h.type('She arrived late.');
        expect(h.text('0-0')).toBe('She arrived.');
        expect(h.editor().isSaved).toBe(false);
        act(() => void vi.advanceTimersByTime(1000));
        expect(h.text('0-0')).toBe('She arrived late.');
        expect(h.editor().isSaved).toBe(true);
        expect(h.editor().isEditing).toBe(true);
        expect(h.toasts).toEqual([]);
    });

    it('keeps the text when another scene is opened or the page is left mid-sentence', () => {
        const h = mountEditor();
        act(() => h.editor().open('She arrived.'));
        h.type('She arrived la');
        h.openScene(1);
        expect(h.text('0-0')).toBe('She arrived la');
        expect(h.text('0-1')).toBe('It rained.');
        expect(h.editor().isEditing).toBe(false);

        act(() => h.editor().open('It rained.'));
        h.type('It poured.');
        act(() => root.unmount());
        expect(h.text('0-1')).toBe('It poured.');
        root = createRoot(host);
    });

    it('follows the scene when Autopilot put another one before it', () => {
        const h = mountEditor();
        act(() => h.editor().open('She arrived.'));
        h.type('She arrived, soaked.');
        h.storyRef.current = insertSceneAt(h.storyRef.current, 0, 0).story;
        h.openScene(1);
        expect(h.text('0-1')).toBe('She arrived, soaked.');
        expect(h.text('0-0')).toBeUndefined();
    });

    it('offers Undo when an edit ends with changes, and nothing when there are none', () => {
        const h = mountEditor();
        act(() => h.editor().open('She arrived.'));
        act(() => h.editor().close());
        expect(h.toasts).toEqual([]);

        act(() => h.editor().open('She arrived.'));
        h.type('She left.');
        act(() => h.editor().close());
        expect(h.text('0-0')).toBe('She left.');
        expect(h.toasts[0].message).toBe('Scene 1.1 saved');
        act(() => h.toasts[0].onAction?.());
        expect(h.text('0-0')).toBe('She arrived.');
    });

    it('does not save an emptied box while the author is still in it', () => {
        const h = mountEditor();
        act(() => h.editor().open('She arrived.'));
        h.type('');
        act(() => void vi.advanceTimersByTime(5000));
        expect(h.text('0-0')).toBe('She arrived.');
        expect(h.editor().isEditing).toBe(true);
    });

    it('never writes into another story', () => {
        const h = mountEditor();
        act(() => h.editor().open('She arrived.'));
        h.type('She arrived la');
        h.storyRef.current = { ...makeStory(), id: 's2' };
        h.openScene(0);
        expect(h.text('0-0')).toBe('She arrived.');
    });
});

describe('scenes that change place', () => {
    it('locateScene finds a scene by what it holds, not by its number', () => {
        const story = makeStory();
        const storm = story.scenes!['0'][1];
        const later = insertSceneAt(story, 0, 0).story;
        expect(locateScene(later, 0, 1, storm)).toBe(2);
        expect(locateScene(story, 0, 1, storm)).toBe(1);
        expect(locateScene(story, 0, 0, { title: 'Gone' })).toBe(0);
    });

    it('markProseMoved marks written scenes only', () => {
        const marked = markProseMoved(makeStory(), ['0-0', '0-5']);
        expect(marked.prose?.['0-0']).toMatchObject({ final: 'She arrived.', stale: { reason: SCENE_MOVED_REASON } });
        expect(marked.prose).not.toHaveProperty('0-5');
        expect(marked.prose?.['0-1']).toEqual({ final: 'It rained.' });
    });
});

describe('EditModal', () => {
    const mountModal = () => {
        const [onConfirm, onCancel] = [vi.fn(), vi.fn()];
        act(() => root.render(<EditModal isOpen title="Concept" value="A door" onConfirm={onConfirm} onCancel={onCancel} />));
        const box = () => host.querySelector('textarea')!;
        return {
            onConfirm,
            onCancel,
            box,
            type: (text: string) =>
                act(() => {
                    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(box(), text);
                    box().dispatchEvent(new Event('input', { bubbles: true }));
                }),
            escape: () => act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))),
            click: (label: string) =>
                act(() => [...host.querySelectorAll('button')].reverse().find((b) => b.textContent === label)!.click())
        };
    };

    it('closes at once when nothing was typed', () => {
        const h = mountModal();
        expect(document.activeElement).toBe(h.box());
        h.escape();
        expect(h.onCancel).toHaveBeenCalledTimes(1);
    });

    it('asks before typed text is thrown away', () => {
        const h = mountModal();
        h.type('A door in the sea');
        h.escape();
        expect(h.onCancel).not.toHaveBeenCalled();
        expect(host.textContent).toContain('Save your changes?');

        h.click('Keep editing');
        expect(host.textContent).not.toContain('Save your changes?');
        expect(h.box().value).toBe('A door in the sea');

        act(() => void host.firstElementChild!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })));
        h.click('Save');
        expect(h.onConfirm).toHaveBeenCalledWith('A door in the sea');

        h.click('Discard');
        expect(h.onCancel).toHaveBeenCalledTimes(1);
    });
});
