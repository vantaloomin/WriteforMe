/**
 * @module hooks/mp3Download
 * The last part of every MP3 the author downloads: join the clips, put the music under them when it
 * is on, hand over the file, and say so once.
 */

import type { AudioDramaSettings } from '@/config';
import { stitchExportMp3 } from '@/services/audio';
import { downloadBlob } from '@/services/browser';
import { buildStoryExportFilename } from '@/services/export';
import type { AudioJobHandle } from './audioJob';
import type { AudioStoryRecord } from './useVoiceManagement';

export interface Mp3Clip {
    blob: Blob;
    label: string;
    seqIdx: number;
    sceneIdx?: number;
    pauseAfterMs?: number | null;
}

export interface Mp3DownloadParams {
    story: AudioStoryRecord | null | undefined;
    clips: Mp3Clip[];
    /** What the closing notice calls it, such as "Scene 1.2". */
    name: string;
    /** The kind of file, and the part of the story it holds, for the file name. */
    format: string;
    scopeTag?: string;
    settings: AudioDramaSettings;
    job: AudioJobHandle;
    showToast: (message: string, variant?: 'success' | 'warning') => void;
}

/** Hands back the file it downloaded. */
export async function downloadMp3(params: Mp3DownloadParams): Promise<Blob> {
    const { story, clips, name, format, scopeTag, settings, job, showToast } = params;
    let noMusic = '';
    const say = settings.backgroundMusic ? 'Adding the music' : clips.length > 1 ? 'Joining the scenes' : '';
    if (say) job.say(say);
    const file = await stitchExportMp3(story, clips, {
        settings,
        signal: job.signal,
        onUnavailable: (reason) => {
            noMusic = reason;
        },
        onProgress: ({ current, total }) => {
            if (say && total > 1) job.say(`${say}, ${current} of ${total}`);
        }
    });
    job.signal.throwIfAborted();
    downloadBlob(
        file,
        buildStoryExportFilename(story, {
            format,
            scopeTag,
            ext: file.type.includes('wav') ? 'wav' : 'mp3',
            increment: true
        })
    );
    if (noMusic) showToast(`${name} is downloaded without music: ${noMusic}`, 'warning');
    else showToast(`${name} is downloaded`, 'success');
    return file;
}
