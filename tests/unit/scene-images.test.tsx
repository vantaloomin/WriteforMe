import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useSceneImages } from '@/hooks/useSceneImages';
import type { UseSceneImagesParams } from '@/hooks/useStoryImagesTypes';
import { SceneIllustration } from '@/views/writer/SceneIllustration';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('the illustration of a scene', () => {
    let host: HTMLDivElement;
    let root: Root;
    beforeEach(() => {
        host = document.body.appendChild(document.createElement('div'));
        root = createRoot(host);
    });
    afterEach(() => {
        act(() => root.unmount());
        host.remove();
    });

    const illustrate = async (stored: unknown) => {
        const calls = {
            callAI: vi.fn(async () => '<response><image_prompt>A lamp</image_prompt></response>'),
            callImageAPI: vi.fn(async () => 'data:image/png;base64,x'),
            showToast: vi.fn(),
            saveImage: vi.fn(async () => undefined)
        };
        let images: ReturnType<typeof useSceneImages> | undefined;
        const params = {
            story: { prose: { '1-0': stored }, scenes: { '1': [{ title: 'The Lamp Room' }] }, cast: [] },
            storyId: 's1',
            callAI: calls.callAI,
            callImageAPI: calls.callImageAPI,
            imageStore: { saveImage: calls.saveImage },
            customImageStyles: [],
            raiseAlert: vi.fn(),
            showToast: calls.showToast,
            requestConfirm: vi.fn(),
            setLoadedImages: vi.fn(),
            setLoadingImages: vi.fn()
        } as unknown as UseSceneImagesParams;
        function Probe() {
            images = useSceneImages(params);
            return null;
        }
        act(() => root.render(<Probe />));
        await act(async () => images?.generateSceneImage(1, 0));
        return calls;
    };

    it.each([
        ['the final text', { final: 'He lit the lamp.' }],
        ['a draft', { draft: 'He lit the lamp.' }],
        ['text kept as an older version kept it', 'He lit the lamp.']
    ])('is drawn from %s', async (_what, stored) => {
        const calls = await illustrate(stored);
        expect(calls.saveImage).toHaveBeenCalledWith('scene_s1_1-0', 'data:image/png;base64,x');
        expect(calls.showToast).toHaveBeenCalledWith('Illustration ready: The Lamp Room');
    });

    it('is not drawn for a scene without text', async () => {
        const calls = await illustrate({ final: ' ' });
        expect(calls.callAI).not.toHaveBeenCalled();
    });

    it('keeps the keyboard on its place while it is drawn again, and when it is deleted', () => {
        const onDraw = vi.fn();
        const show = (src: string | undefined, isDrawing: boolean) =>
            act(() =>
                root.render(
                    <SceneIllustration
                        src={src}
                        alt="The Lamp Room"
                        isDrawing={isDrawing}
                        onDraw={onDraw}
                        onDelete={vi.fn()}
                    />
                )
            );
        show('data:image/png;base64,x', false);
        const again = host.querySelector<HTMLButtonElement>('[aria-label="Illustrate again"]');
        again?.focus();
        act(() => again?.click());
        show('data:image/png;base64,x', true);
        act(() => again?.click());
        expect(onDraw).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(again);

        show('data:image/png;base64,x', false);
        const remove = host.querySelector<HTMLButtonElement>('[aria-label="Delete the illustration"]');
        remove?.focus();
        act(() => remove?.click());
        show(undefined, false);
        expect(host.contains(document.activeElement)).toBe(true);
    });
});
