/**
 * @module domain/audio/recordingMoves
 * Recordings are stored by the place of their scene. When scenes are added, moved, deleted or
 * brought back, each recording is found by its text and goes to where that scene is now.
 */

import { sceneAudioText } from './performanceSheet';
import { computeSceneProseHash } from './sequenceAudioPlan';
import type { SceneRecording } from './sceneRecordings';
import type { AudioStoryLike } from './voiceProfileTypes';

export interface RecordingMove {
    from: string;
    to: string;
}

/**
 * Where recordings have to go. No recording is lost: one that has to make room and has no scene of
 * its own takes the place of the one that came. Empty when all are where they belong.
 */
export function recordingMoves(
    story: AudioStoryLike | null | undefined,
    recordings: Record<string, SceneRecording>
): RecordingMove[] {
    const places = Object.keys(recordings);
    if (places.length === 0) return [];
    const wanted = new Map<string, string>();
    Object.keys(story?.prose || {}).forEach((place) => {
        const [sequence, scene] = place.split('-').map(Number);
        const text = sceneAudioText(story, sequence, scene).trim();
        if (text) wanted.set(place, computeSceneProseHash(text));
    });
    const isHome = (place: string) => recordings[place]?.textHash === wanted.get(place);
    // Without its voices a recording is dated by when it was stored, which moving it would change.
    const astray = places.filter((place) => recordings[place].voiceSigHash && !isHome(place));

    const moves: RecordingMove[] = [];
    const takenFrom = new Set<string>();
    wanted.forEach((hash, to) => {
        if (isHome(to)) return;
        const from = astray.find((place) => !takenFrom.has(place) && recordings[place].textHash === hash);
        if (!from) return;
        takenFrom.add(from);
        moves.push({ from, to });
    });
    const filled = new Set(moves.map(({ to }) => to));
    const freed = [...takenFrom].filter((place) => !filled.has(place));
    const pushedOut = places.filter((place) => filled.has(place) && !takenFrom.has(place));
    pushedOut.forEach((from, i) => moves.push({ from, to: freed[i] }));
    return moves;
}
