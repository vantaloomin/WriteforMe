/**
 * @module hooks/useSceneImages
 * The illustration of a scene: asks a model what to draw, draws it, keeps it in IndexedDB and
 * deletes it. Beats planned by an older version may have one each, which can only be deleted.
 */

import { useCallback } from 'react';
import { DEFAULT_IMAGE_STYLES, appendImageStylePrompt } from '@/config';
import { formatSceneSummary, getSceneActiveCast, type ActiveCastMember } from '@/domain/story';
import { cleanImagePrompt, sceneReferenceCast } from '@/services/images';
import type { SceneBlueprint } from '@/types';
import type { UseSceneImagesParams } from './useStoryImagesTypes';

export function useSceneImages({
    story,
    selectedSequence,
    selectedScene,
    storyId,
    callAI,
    callImageAPI,
    imageStore,
    customImageStyles,
    raiseAlert,
    showToast,
    requestConfirm,
    setLoadedImages,
    setLoadingImages
}: UseSceneImagesParams) {
    /** Asks first. `stored` is its key in IndexedDB, `shown` the one among the loaded images. */
    const deleteImage = useCallback(
        (stored: string, shown: string) =>
            requestConfirm({
                title: 'Delete the illustration?',
                message: 'It also goes from the exported book.',
                confirmLabel: 'Delete',
                danger: true,
                onConfirm: async () => {
                    try {
                        await imageStore.deleteImage(stored);
                        setLoadedImages((prev) => {
                            const copy = { ...prev };
                            delete copy[shown];
                            return copy;
                        });
                        showToast('Illustration deleted');
                    } catch (err) {
                        console.error(err);
                        const msg = err instanceof Error ? err.message : String(err);
                        showToast(`The illustration could not be deleted: ${msg}`, 'error');
                    }
                }
            }),
        [imageStore, requestConfirm, setLoadedImages, showToast]
    );
    const deleteBeatImage = (seqIdx: number, sceneIdx: number, beatIdx: number): void => {
        const key = `${seqIdx}-${sceneIdx}`;
        deleteImage(`beat_${storyId}_${key}_${beatIdx}`, `${key}-${beatIdx}`);
    };
    const deleteSceneImage = (seqIdx: number, sceneIdx: number): void => {
        const key = `${seqIdx}-${sceneIdx}`;
        deleteImage(`scene_${storyId}_${key}`, `scene_${key}`);
    };

    const generateSceneImage = useCallback(
        async (seqIdx?: number | null, sceneIdx?: number | null) => {
            const seq =
                seqIdx !== undefined && seqIdx !== null
                    ? seqIdx
                    : selectedSequence !== null
                      ? selectedSequence
                      : 0;
            const s =
                sceneIdx !== undefined && sceneIdx !== null
                    ? sceneIdx
                    : selectedScene !== null
                      ? selectedScene
                      : 0;
            const sId = `${seq}-${s}`;

            if (!storyId) {
                showToast('Open a story first', 'error');
                return;
            }

            const proseMap = (story?.prose || {}) as Record<
                string,
                { final?: string; draft?: string } | undefined
            >;
            const sceneProse = proseMap[sId];
            const proseText = String(sceneProse?.final || sceneProse?.draft || '').trim();
            if (!proseText) {
                showToast('Write the scene first, then illustrate it', 'error', { goTo: 'writer' });
                return;
            }

            const sceneKey = `scene_${sId}`;
            setLoadingImages((prev) => ({ ...prev, [sceneKey]: true }));

            try {
                const scenesMap = (story?.scenes || {}) as Record<
                    string,
                    Array<SceneBlueprint & Record<string, unknown>>
                >;
                const scene = (scenesMap[`${seq}`] || [])[s];
                const sceneTitle = scene?.title || `Scene ${s + 1}`;
                const sceneDesc = scene
                    ? formatSceneSummary(scene) || 'No description provided'
                    : 'No description provided';

                const castArr = (story?.cast || []) as Array<ActiveCastMember & Record<string, unknown>>;
                const resolvedCast = scene ? getSceneActiveCast(scene, castArr) : [];
                const sceneCast: Array<ActiveCastMember & Record<string, unknown>> =
                    resolvedCast.length > 0
                        ? (resolvedCast as Array<ActiveCastMember & Record<string, unknown>>)
                        : ((scene?.cast_ids as string[] | undefined) || [])
                              .map((id) => castArr.find((c) => c.id === id))
                              .filter((c): c is ActiveCastMember & Record<string, unknown> => Boolean(c));
                const castInfo =
                    sceneCast.length > 0
                        ? sceneCast
                              .map(
                                  (c) =>
                                      `- ${c.name}: ${c.role || 'No role details'}. Visual traits: ${String(c.visual_description || c.appearance || (c.details as { appearance?: unknown } | undefined)?.appearance || 'Not specified')}.`
                              )
                              .join('\n')
                        : 'No specific cast defined for this scene.';

                const proseExcerpt = proseText.length > 3500 ? `${proseText.slice(0, 3500)}...` : proseText;

                const sysPrompt = `You are a master cinematic concept artist and visual design agent for publishing. Your task is to analyze the narrative prose of a scene, along with the scene setting and characters, and create a highly detailed, evocative, cinematic image generation prompt capturing the scene's key dramatic climax or most visually striking moment.
Focus on describing the visual scene: composition, camera angle, character positioning, facial expressions, attire, environment/setting, atmosphere, dramatic lighting, color palette, and mood.
Do not use buzzwords like "photorealistic", "ultra realistic", "8k", or "trending on artstation". Instead, write vivid descriptive sentences that establish cinematic texture, depth, and emotional gravity.
Avoid long-winded meta-explanations.

## Input Schema Definition
You will receive:
- SCENE CONTEXT: Title, sequence, and narrative purpose.
- CHARACTERS PRESENT: Cast details and visual traits.
- SCENE NARRATIVE PROSE: The actual prose text from the manuscript.

Output ONLY the raw image generation prompt itself. Wrap the prompt text in standard envelope: <response><image_prompt>...</image_prompt></response>`;

                const userPrompt = `SCENE CONTEXT:
Title: ${sceneTitle}
Description: ${sceneDesc}

CHARACTERS IN SCENE:
${castInfo}

SCENE NARRATIVE PROSE:
${proseExcerpt}

Please craft a single, highly evocative and descriptive widescreen (16:9) cinematic concept art prompt that captures the dramatic peak and visual atmosphere of this scene. Focus on concrete visuals, environment details, character actions/expressions, and lighting. Do not include style-specific instructions as a global art style will be appended. Return ONLY the prompt wrapped in <response><image_prompt>...</image_prompt></response>.

BEGIN GENERATING IMAGE PROMPT`;

                const promptBase = await callAI(
                    userPrompt,
                    sysPrompt,
                    false,
                    'Scene Image Prompt Agent',
                    'dev'
                );

                const selectedStyleId = String(story?.imageStyle || 'none');
                const combinedStyles = [...DEFAULT_IMAGE_STYLES, ...customImageStyles];
                const styleObj = combinedStyles.find((st) => st.id === selectedStyleId);
                const styleDescription = styleObj ? styleObj.description : '';
                const finalPrompt = appendImageStylePrompt(cleanImagePrompt(promptBase), styleDescription);

                const dataUrl = await callImageAPI(finalPrompt, '16:9', sceneReferenceCast(sceneCast));
                await imageStore.saveImage(`scene_${storyId}_${sId}`, dataUrl);
                setLoadedImages((prev) => ({ ...prev, [sceneKey]: dataUrl }));
                showToast(`Illustration ready: ${sceneTitle}`);
            } catch (err) {
                console.error(err);
                const msg = err instanceof Error ? err.message : String(err);
                raiseAlert(`The illustration could not be drawn: ${msg}`);
            } finally {
                setLoadingImages((prev) => ({ ...prev, [sceneKey]: false }));
            }
        },
        [
            callAI,
            callImageAPI,
            customImageStyles,
            imageStore,
            raiseAlert,
            selectedScene,
            selectedSequence,
            showToast,
            story?.cast,
            story?.imageStyle,
            story?.prose,
            story?.scenes,
            storyId
        ]
    );

    return { deleteBeatImage, generateSceneImage, deleteSceneImage };
}
