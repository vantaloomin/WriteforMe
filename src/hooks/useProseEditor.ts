/**
 * @module hooks/useProseEditor
 * Editing a scene's text by hand. What is typed is saved as the author pauses and when they
 * leave the scene or the page, so there is nothing to lose and no save button. Ending an edit
 * offers Undo, which puts the scene back as it was when the edit began.
 */

import { useEffect, useState } from 'react';
import { locateScene, proseEntryText, withSceneProseEdited, type SceneEditableStory } from '@/domain/story';
import { storyStore } from '@/services/storage';
import { useOnLeave } from './useOnLeave';

const SAVE_AFTER_MS = 800;

interface EditableStory extends SceneEditableStory {
    id?: string;
}

export interface UseProseEditorParams<S extends EditableStory> {
    story: S;
    seqIdx: number;
    sceneIdx: number;
    setStory: (updater: (prev: S) => S) => void;
    storyRef: { current: S };
    showToast: (
        message: string,
        type?: string,
        options?: { actionLabel?: string; onAction?: () => void }
    ) => void;
}

interface EditSession {
    draft: string;
    /** The text in the story, as far as this editor put it there. */
    saved: string;
    /** The text when the edit began. */
    start: string;
}

export interface ProseEditor {
    isEditing: boolean;
    draft: string;
    setDraft: (text: string) => void;
    /** Whether the box holds changes and all of them are in the story. */
    isSaved: boolean;
    open: (text: string) => void;
    close: () => void;
    /** Puts a finished text in the scene at once: a passage edited or rewritten in place. */
    replace: (text: string) => void;
}

export function useProseEditor<S extends EditableStory>({
    story,
    seqIdx,
    sceneIdx,
    setStory,
    storyRef,
    showToast
}: UseProseEditorParams<S>): ProseEditor {
    const [session, setSession] = useState<EditSession | null>(null);
    const scene = story.scenes?.[`${seqIdx}`]?.[sceneIdx];

    const write = (text: string): void => {
        setStory((prev) => {
            if (prev.id !== story.id) return prev;
            const at = locateScene(prev, seqIdx, sceneIdx, scene);
            const next = withSceneProseEdited(prev, `${seqIdx}-${at}`, text);
            storyRef.current = next;
            if (prev.id) storyStore.saveStory(prev.id, next).catch(console.warn);
            return next;
        });
    };
    const offerUndo = (before: string): void =>
        showToast(`Scene ${String(scene?.number || `${seqIdx + 1}.${sceneIdx + 1}`)} saved`, 'success', {
            actionLabel: 'Undo',
            onAction: () => write(before)
        });
    const close = (): void => {
        if (!session) return;
        if (session.draft !== session.saved) write(session.draft);
        if (session.draft !== session.start) offerUndo(session.start);
        setSession(null);
    };
    useOnLeave(`${story.id}/${seqIdx}-${sceneIdx}`, close);

    useEffect(() => {
        // An emptied box is most often on its way to new text: it is only saved by closing.
        if (!session || session.draft === session.saved || !session.draft.trim()) return;
        const timer = setTimeout(() => {
            write(session.draft);
            setSession((now) => now && { ...now, saved: session.draft });
        }, SAVE_AFTER_MS);
        return () => clearTimeout(timer);
    }, [session]);

    return {
        isEditing: session !== null,
        draft: session?.draft ?? '',
        setDraft: (draft) => setSession((now) => now && { ...now, draft }),
        isSaved: session !== null && session.draft === session.saved && session.draft !== session.start,
        open: (text) => setSession({ draft: text, saved: text, start: text }),
        close,
        replace: (text) => {
            const before = proseEntryText(story.prose?.[`${seqIdx}-${sceneIdx}`]);
            setSession(null);
            write(text);
            offerUndo(before);
        }
    };
}
