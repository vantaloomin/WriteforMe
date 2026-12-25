/**
 * @module hooks/useRemoveCharacter
 * Takes a character out of the cast: asks first, keeps the story as it was in its History, then
 * removes them with everything that is filed under their name.
 */

import type { MutableRefObject } from 'react';
import { removeCastMember, scenesWithCastMember } from '@/domain/cast';
import { restorePointStore } from '@/services/storage';
import { useUiStore } from '@/stores';

export interface UseRemoveCharacterParams<S> {
    storyRef: MutableRefObject<S>;
    setStory: (updater: (prev: S) => S) => unknown;
    showToast: (message: string, type?: string) => void;
}

const inScenes = (story: object, index: number): string => {
    const { planned, written } = scenesWithCastMember(story, index);
    const all = planned + written;
    if (all === 0) return '';
    return all === 1
        ? ' The scene they are in stays as it is.'
        : ` The ${all} scenes they are in stay as they are.`;
};

export function useRemoveCharacter<S extends { id?: string; cast?: Array<{ id?: string; name?: string }> }>({
    storyRef,
    setStory,
    showToast
}: UseRemoveCharacterParams<S>): (index: number, onRemoved: () => void) => void {
    const requestConfirm = useUiStore((state) => state.requestConfirm);
    return (index, onRemoved) => {
        const member = storyRef.current.cast?.[index];
        if (!member) return;
        const name = member.name || 'this character';
        void requestConfirm({
            title: `Remove ${name} from the cast?`,
            message: `Their relationships, their arc and what they know go with them.${inScenes(storyRef.current, index)} History on the Overview can bring them back.`,
            confirmLabel: 'Remove',
            danger: true,
            onConfirm: async () => {
                const story = storyRef.current;
                await restorePointStore
                    .add(
                        String(story.id || ''),
                        story as Record<string, unknown>,
                        'before',
                        `Before removing ${name}`
                    )
                    .catch((err: unknown) => console.warn('[RestorePoints] Skipped a restore point:', err));
                setStory((prev) => {
                    // The cast can have changed while the question stood.
                    const at = (prev.cast || []).findIndex((one) =>
                        member.id ? one.id === member.id : one.name === member.name
                    );
                    return removeCastMember(prev, at);
                });
                onRemoved();
                showToast(`${name} is no longer in the cast`, 'success');
            }
        });
    };
}
