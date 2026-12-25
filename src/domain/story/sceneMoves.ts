/**
 * @module domain/story/sceneMoves
 * Scenes that change place: finding one again, marking its text as written for elsewhere, and
 * taking a move back.
 */

import type { SceneEditableStory } from './editableStory';
import { BLUEPRINT_EDITED_REASON, proseEntryText, type ProseStaleInfo } from './sceneEditing';

export const SCENE_MOVED_REASON = 'Moved since it was written';

/** A scene without the parts that only say where it stands. */
function sceneContent(scene: unknown): string {
    const content = { ...(scene as Record<string, unknown> | null) };
    delete content.id;
    delete content.number;
    return JSON.stringify(content);
}

/**
 * Where a scene stands now in its sequence. Autopilot can put new scenes before the one being
 * edited, so an editor that saves late looks its scene up first. Answers `sceneIdx` when no other
 * place holds it.
 */
export function locateScene(
    story: SceneEditableStory,
    seqIdx: number,
    sceneIdx: number,
    scene: unknown
): number {
    const scenes = story.scenes?.[`${seqIdx}`] || [];
    if (!scene || scenes[sceneIdx] === scene) return sceneIdx;
    const wanted = sceneContent(scene);
    if (sceneContent(scenes[sceneIdx]) === wanted) return sceneIdx;
    const found = scenes.findIndex((candidate) => sceneContent(candidate) === wanted);
    return found >= 0 ? found : sceneIdx;
}

/**
 * Says of a scene that was just moved that its text was written for another place. A scene that is
 * back where it was written loses the mark; plan edits it was marked for stay.
 */
export function markProseMoved<S extends { prose?: Record<string, unknown> }>(
    story: S,
    fromKey: string,
    toKey: string
): S {
    const entry = story.prose?.[toKey];
    if (!proseEntryText(entry)) return story;
    const { stale: marked, ...kept } = (
        typeof entry === 'object' ? entry : { final: String(entry) }
    ) as Record<string, unknown> & { stale?: Partial<ProseStaleInfo> };
    const changedFields = marked?.changedFields ?? [];
    const origin = marked?.moved_from ?? fromKey;
    const isMoved = origin !== toKey;
    const next: Record<string, unknown> = kept;
    if (isMoved || changedFields.length > 0) {
        next.stale = {
            reason: changedFields.length > 0 ? BLUEPRINT_EDITED_REASON : SCENE_MOVED_REASON,
            changedFields,
            at: Date.now(),
            ...(isMoved ? { moved_from: origin } : {})
        } satisfies ProseStaleInfo;
    }
    return { ...story, prose: { ...story.prose, [toKey]: next } };
}

/**
 * Puts scenes, beats and prose back as they were `before` a move. Null when any of them was changed
 * `after` it, or another story is open: going back would take that work away too.
 */
export function undoSceneMove<T extends SceneEditableStory & { id?: string }>(story: T, before: T, after: T): T | null {
    const isUntouched =
        story.id === after.id &&
        story.scenes === after.scenes &&
        story.beats === after.beats &&
        story.prose === after.prose;
    return isUntouched ? { ...story, scenes: before.scenes, beats: before.beats, prose: before.prose } : null;
}
