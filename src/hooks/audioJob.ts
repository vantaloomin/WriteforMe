/**
 * @module hooks/audioJob
 * One recording, or one MP3 being put together, that the author started with its own button. While
 * it runs the header says what it is and can stop it, so nothing is toasted before its end.
 */

import { recordingProblem } from '@/domain/audio';
import { useAudioStore } from '@/stores/useAudioStore';
import type { UseAudioProductionParams } from './audioProductionTypes';

export interface AudioJobHandle {
    signal: AbortSignal;
    /** What the Stop button in the header does; for a job that has a Stop button of its own too. */
    stop: () => void;
    /** What is happening now, for the second half of the line in the header. */
    say: (detail: string) => void;
    /** For the `onProgress` of a recording. `scene` names it when the job is about several. */
    sayLine: (scene?: string) => (progress: Record<string, unknown>) => void;
}

/** Runs one job. True when it ended by itself, false when the author stopped it. */
export async function runAudioJob(
    title: string,
    work: (job: AudioJobHandle) => Promise<void>
): Promise<boolean> {
    const controller = new AbortController();
    const isMine = () => useAudioStore.getState().audioJob?.stop === stop;
    const end = () => {
        if (isMine()) useAudioStore.getState().setAudioJob(null);
    };
    const stop = () => {
        end();
        controller.abort();
    };
    const say = (detail: string) => {
        if (isMine()) useAudioStore.getState().setAudioJob({ title, detail, stop });
    };
    const sayLine: AudioJobHandle['sayLine'] =
        (scene = '') =>
        ({ stage, current, total }) => {
            if (stage !== 'synthesizing' || !Number(total)) return;
            const line = `line ${String(current)} of ${String(total)}`;
            say(scene ? `Scene ${scene}, ${line}` : line[0].toUpperCase() + line.slice(1));
        };

    useAudioStore.getState().setAudioJob({ title, detail: '', stop });
    try {
        await work({ signal: controller.signal, stop, say, sayLine });
        return !controller.signal.aborted;
    } catch (err) {
        if (controller.signal.aborted) return false;
        throw err;
    } finally {
        end();
    }
}

/** Says what was not done and why. It stays until dismissed: a recording takes minutes, and its author may be away. */
export function reportAudioFailure(
    showToast: UseAudioProductionParams['showToast'],
    what: string,
    error: unknown,
    backend?: string
): void {
    showToast(`${what}: ${recordingProblem(error, backend)}`, 'error', { durationMs: 0 });
}
