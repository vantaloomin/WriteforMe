/**
 * @module hooks/useRecordingsFollowScenes
 * Keeps each recording at the scene it is of, whatever moved the scene: the Outline, the Board, a
 * requested change, an undo or an older version from History.
 */

import { useEffect, useRef } from 'react';
import { recordingMoves, type AudioStoryLike, type RecordingMove, type SceneRecording } from '@/domain/audio';
import type { AudioStore } from '@/services/storage';

type Store = Pick<AudioStore, 'getSceneAudio' | 'saveSceneAudio' | 'deleteSceneAudio'>;

const placeOf = (key: string): [number, number] => {
    const [sequence, scene] = key.split('-').map(Number);
    return [sequence, scene];
};

/** All are read before the first is written, so none is overwritten before it is safe. */
export async function moveRecordings(store: Store, storyId: string, moves: RecordingMove[]): Promise<void> {
    const read = await Promise.all(
        moves.map(async (move) => ({
            move,
            record: await store.getSceneAudio(storyId, ...placeOf(move.from))
        }))
    );
    const found = read.filter(({ record }) => record?.blob);
    for (const { move, record } of found) {
        const [seqIdx, sceneIdx] = placeOf(move.to);
        await store.saveSceneAudio({ ...record!, storyId, seqIdx, sceneIdx });
    }
    const filled = new Set(found.map(({ move }) => move.to));
    for (const { move } of found) {
        if (!filled.has(move.from)) await store.deleteSceneAudio(storyId, ...placeOf(move.from));
    }
}

export interface UseRecordingsFollowScenesParams {
    story: (AudioStoryLike & { id?: string }) | null | undefined;
    recordings: Record<string, SceneRecording & { storyId?: string }>;
    store: Store | null | undefined;
    /** While something is being recorded nothing is moved. */
    isBusy: boolean;
    onMoved: (storyId: string) => unknown;
}

export function useRecordingsFollowScenes(params: UseRecordingsFollowScenesParams): void {
    const { story, recordings, store, isBusy, onMoved } = params;
    const moving = useRef(false);
    const tried = useRef('');
    const { id: storyId, prose, scenes } = story || {};
    const latest = useRef({ story, onMoved });
    latest.current = { story, onMoved };

    useEffect(() => {
        if (!storyId || !store || isBusy || moving.current) return;
        // The list of another story is still there for a moment after switching.
        if (Object.values(recordings).some((one) => one.storyId && one.storyId !== storyId)) return;
        const moves = recordingMoves(latest.current.story, recordings);
        const plan = JSON.stringify([storyId, moves]);
        if (moves.length === 0) tried.current = '';
        // A move that did not work is not tried over and over.
        if (moves.length === 0 || plan === tried.current) return;
        tried.current = plan;
        moving.current = true;
        moveRecordings(store, storyId, moves)
            .catch((err: unknown) =>
                console.warn('[AudioStore] Recordings were not moved with their scenes:', err)
            )
            .finally(() => {
                moving.current = false;
                latest.current.onMoved(storyId);
            });
    }, [storyId, prose, scenes, recordings, store, isBusy]);
}
