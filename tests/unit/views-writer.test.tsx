import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { WriterHarness } from './helpers/writerPipelineFixtures';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

function renderIntoRoot(element: React.ReactElement): void {
    act(() => {
        root.render(element);
    });
}

function findButton(text: string): HTMLButtonElement {
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes(text)
    );
    if (!btn) {
        throw new Error(`Button containing "${text}" not found`);
    }
    return btn;
}


describe('Phase 5F: WriterView', () => {
    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.restoreAllMocks();
    });

    it('renders WriterView Director Card, handles Write/Read actions, Stale bar, and Blueprint Edit save', () => {
        const updateSceneBlueprint = vi.fn();
        const handleCascadeSceneToProse = vi.fn();
        const handleAutoGenerateScene = vi.fn();
        const enterReaderMode = vi.fn();
        const setSelectedScene = vi.fn();
        const showToast = vi.fn();

        renderIntoRoot(
            <WriterHarness
                onUpdateSceneBlueprint={updateSceneBlueprint}
                onCascade={handleCascadeSceneToProse}
                onAutoGenerate={handleAutoGenerateScene}
                onEnterReader={enterReaderMode}
                onSetSelectedScene={setSelectedScene}
                onToast={showToast}
            />
        );

        expect(container.textContent).toContain('Signal Fire');
        expect(container.textContent).toContain('Edited');
        expect(container.textContent).toContain('Recover the logbook before the tide rises.');

        // Next scene button
        const nextBtn = container.querySelector('button[aria-label="Next Scene"]') as HTMLButtonElement;
        act(() => {
            nextBtn.click();
        });
        expect(setSelectedScene).toHaveBeenCalledWith(1);

        // Stale bar Patch Prose
        act(() => {
            findButton('Patch Prose').click();
        });
        expect(handleCascadeSceneToProse).toHaveBeenCalledWith(0, 0);

        // Open Write popover & click Re-Write Prose
        act(() => {
            findButton('Write').click();
        });
        act(() => {
            findButton('Re-Write Prose').click();
        });
        expect(handleAutoGenerateScene).toHaveBeenCalledWith(0, 0, { forceFullRewrite: true });

        // Read button
        act(() => {
            findButton('Read').click();
        });
        expect(enterReaderMode).toHaveBeenCalledWith(0, 0);

        // Blueprint Edit -> modify title -> Save
        act(() => {
            findButton('Edit').click();
        });
        const titleInput = container.querySelector('input[type="text"]') as HTMLInputElement;
        expect(titleInput).toBeTruthy();
        act(() => {
            findButton('Save').click();
        });
        expect(updateSceneBlueprint).toHaveBeenCalledWith(
            0,
            0,
            expect.objectContaining({
                title: 'Signal Fire',
                pov_character: 'Nora Vale'
            })
        );
        expect(showToast).toHaveBeenCalledWith('Scene 1 blueprint saved', 'success');

        // Cancel with nothing changed just closes; with a changed title it asks first
        act(() => findButton('Edit').click());
        act(() => findButton('Cancel').click());
        expect(container.querySelector('input[type="text"]')).toBeNull();

        act(() => findButton('Edit').click());
        const box = container.querySelector('input[type="text"]') as HTMLInputElement;
        act(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(box, 'Beacon');
            box.dispatchEvent(new Event('input', { bubbles: true }));
        });
        act(() => findButton('Cancel').click());
        expect(document.body.textContent).toContain('Save your changes?');
        const discard = [...document.body.querySelectorAll('button')].find((b) => b.textContent === 'Discard')!;
        act(() => discard.click());
        expect(updateSceneBlueprint).toHaveBeenCalledTimes(1);
        expect(container.querySelector('input[type="text"]')).toBeNull();
    });

    it('offers Regen Audio when a scene has prose but no finished audio, and holds it while audio plays', () => {
        const handleRegenerateSceneAudio = vi.fn();

        // A run that stopped part-way leaves no saved audio: Regen Audio is still there.
        renderIntoRoot(<WriterHarness audioStatus="none" onRegenerateAudio={handleRegenerateSceneAudio} />);
        act(() => {
            findButton('Audio').click();
        });
        expect(findButton('Regen Audio').disabled).toBe(false);
        act(() => {
            findButton('Regen Audio').click();
        });
        expect(handleRegenerateSceneAudio).toHaveBeenCalledWith(0, 0);

        // While audio is playing or being made, it waits for Pause Audio.
        renderIntoRoot(
            <WriterHarness audioStatus="none" isAnyAudioPlaying onRegenerateAudio={handleRegenerateSceneAudio} />
        );
        act(() => {
            findButton('Audio').click();
        });
        expect(findButton('Pause Audio').disabled).toBe(false);
        expect(findButton('Regen Audio').disabled).toBe(true);
    });

    it('handles WriterView Manuscript Slop Audit drawer, Allowlist, Surgical Clean, and Inline Serif Editor', () => {
        const handleRunManualSlopClean = vi.fn();
        const handleAddStoryAllowlistItem = vi.fn();
        const showToast = vi.fn();

        renderIntoRoot(
            <WriterHarness
                initialWorkspaceTab="manuscript"
                onSlopClean={handleRunManualSlopClean}
                onAllowlist={handleAddStoryAllowlistItem}
                onToast={showToast}
            />
        );

        expect(container.textContent).toContain('Dramatic Beats (1)');

        // Open Slop Audit Drawer via badge
        const slopBadge = container.querySelector('[data-testid="writer-slop-badge"]') as HTMLButtonElement;
        expect(slopBadge).toBeTruthy();
        act(() => {
            slopBadge.click();
        });
        const drawer = container.querySelector('[data-testid="writer-slop-drawer"]');
        expect(drawer).toBeTruthy();
        expect(drawer?.textContent).toContain('eyes widened');

        // Filter to Closer only
        act(() => {
            findButton('Closer (1)').click();
        });
        expect(drawer?.textContent).toContain('Everything would change.');
        expect(drawer?.textContent).not.toContain('eyes widened');

        // Reset filter to All & allow item + run clean
        act(() => {
            findButton('All (2)').click();
        });
        const allowBtn = container.querySelector('[data-testid="slop-allow-btn"]') as HTMLButtonElement;
        act(() => {
            allowBtn.click();
        });
        expect(handleAddStoryAllowlistItem).toHaveBeenCalledWith('eyes widened');

        act(() => {
            findButton('Surgical Clean').click();
        });
        expect(handleRunManualSlopClean).toHaveBeenCalledWith(0, 0);

        // The whole text opens in one box and closes with Done
        const button = (label: string) =>
            Array.from(container.querySelectorAll('button')).find((b) => b.textContent === label);
        act(() => button('Edit')!.click());
        expect(container.querySelector('textarea[aria-label="Scene text"]')).toBeTruthy();
        act(() => button('Done')!.click());
        expect(container.querySelector('textarea[aria-label="Scene text"]')).toBeNull();
        expect(showToast).not.toHaveBeenCalled();
    });

    it('keeps a plan that was being edited when the page is left', () => {
        const updateSceneBlueprint = vi.fn();
        const edit = () => {
            act(() => root.render(<WriterHarness onUpdateSceneBlueprint={updateSceneBlueprint} />));
            act(() => findButton('Edit').click());
        };
        edit();
        act(() => root.render(<div />));
        expect(updateSceneBlueprint).not.toHaveBeenCalled();

        edit();
        const title = Array.from(container.querySelectorAll('input')).find((i) => i.value)!;
        act(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(title, 'A new title');
            title.dispatchEvent(new Event('input', { bubbles: true }));
        });
        act(() => root.render(<div />));
        expect(updateSceneBlueprint.mock.calls[0]).toMatchObject([0, 0, { title: 'A new title' }]);
    });

});
