/**
 * @module domain/audio/sceneRecordings
 * Whether a recorded scene still has the text of the scene and the voices of the cast. A recording
 * that does not is kept and called old: only recording the scene again replaces it.
 */

import { computeSceneProseHash } from './sequenceAudioPlan';
import { sceneAudioText } from './performanceSheet';
import { computeSceneVoiceSignatureHash } from './voiceIdentity';
import type { AudioStoryLike } from './voiceProfileTypes';

export interface SceneRecording {
    seqIdx?: number | string;
    sceneIdx?: number | string;
    textHash?: string;
    /** The voices it was made with (`computeSceneVoiceSignatureHash`). Older recordings have none. */
    voiceSigHash?: string;
    updatedAt?: number;
}

/** When a voice last changed is all there is to go by for a recording without `voiceSigHash`. */
type CastStory = AudioStoryLike & { audio_cast_updated_at?: number };

export interface SceneRecordingCheck {
    fresh: boolean;
    reason: 'missing' | 'prose_changed' | 'voice_changed' | null;
}

const hasOldText = ({ textHash }: SceneRecording, text: string): boolean =>
    Boolean(textHash && text && textHash !== computeSceneProseHash(text));

function hasOldVoice(recording: SceneRecording, text: string, story: CastStory | null | undefined): boolean {
    // Who speaks is read from the text, so with another text the two signatures cannot be compared.
    if (recording.voiceSigHash && !hasOldText(recording, text)) {
        return recording.voiceSigHash !== computeSceneVoiceSignatureHash(text, story);
    }
    return Number(recording.updatedAt) < Number(story?.audio_cast_updated_at);
}

export function checkSceneRecording(
    recording: SceneRecording | null | undefined,
    sceneText: string,
    story?: CastStory | null
): SceneRecordingCheck {
    if (!recording) return { fresh: false, reason: 'missing' };
    const text = String(sceneText || '').trim();
    if (hasOldText(recording, text)) return { fresh: false, reason: 'prose_changed' };
    if (hasOldVoice(recording, text, story)) return { fresh: false, reason: 'voice_changed' };
    return { fresh: true, reason: null };
}

/** What a joined MP3 may take: a sequence in which a character changes voice halfway is no use. */
export function recordingsInCurrentVoices<T extends object>(
    recordings: T[] | null | undefined,
    story: CastStory | null | undefined
): T[] {
    return (recordings || []).filter((recording) => {
        const { seqIdx, sceneIdx } = recording as SceneRecording;
        return !hasOldVoice(recording, sceneAudioText(story, Number(seqIdx), Number(sceneIdx)), story);
    });
}

/** The scenes ("0-2") that sound different in `after`, where a voice of the cast was changed. */
export function scenesWithOtherVoices(before: AudioStoryLike, after: AudioStoryLike): string[] {
    // Without an id a story is taken as it is given, not as it is open right now.
    const [was, is] = [before, after].map((story) => ({ ...story, id: '' }));
    return Object.keys(after.prose || {}).filter((key) => {
        const [sequence, scene] = key.split('-').map(Number);
        const text = sceneAudioText(after, sequence, scene).trim();
        return (
            Boolean(text) &&
            computeSceneVoiceSignatureHash(text, was) !== computeSceneVoiceSignatureHash(text, is)
        );
    });
}
