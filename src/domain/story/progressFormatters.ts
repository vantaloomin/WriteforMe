/**
 * @module domain/story/progressFormatters
 * Audio duration, size and stage formatters.
 */

export const AUDIO_PRODUCTION_STAGE_ORDER: readonly string[] = [
    'parsing',
    'casting',
    'synthesis',
    'mastering',
    'archiving'
];

/** Formats seconds cleanly as `0s`, `45s`, `3m 05s`, or `1h 04m`. */
export function formatAudioDuration(seconds: number | string | null | undefined): string {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    if (total <= 0) return '0s';
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`;
    if (mins > 0) return `${mins}m ${String(secs).padStart(2, '0')}s`;
    return `${secs}s`;
}

/** Formats a byte count cleanly in KB or MB. */
export function formatBytesCompact(bytes: number | string | null | undefined): string {
    const b = Math.max(0, Number(bytes) || 0);
    if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

/** Maps raw audio job stage keys/messages onto the canonical 5-stage pipeline labels. */
export function mapAudioStageToCanonical(rawStage = '', rawMessage = ''): string {
    const st = String(rawStage || '').toLowerCase();
    const msg = String(rawMessage || '').toLowerCase();
    if (st === 'done') return 'done';
    if (
        st === 'saving' ||
        st === 'archiving' ||
        msg.includes('offline store') ||
        msg.includes('offline audio library') ||
        msg.includes('indexeddb')
    ) {
        return 'archiving';
    }
    if (
        st === 'encoding' ||
        st === 'audiomastering' ||
        st === 'audio_mastering' ||
        msg.includes('mastering') ||
        msg.includes('encoding') ||
        msg.includes('128kbps') ||
        msg.includes('lufs')
    ) {
        return 'mastering';
    }
    if (st === 'synthesizing' || st === 'chunk_synthesis' || msg.includes('synthesizing') || msg.includes('chunk')) {
        return 'synthesis';
    }
    if (
        st === 'voice_tournaments' ||
        st === 'voice_alignment' ||
        msg.includes('voice') ||
        msg.includes('master voice') ||
        msg.includes('calibrat')
    ) {
        return 'casting';
    }
    if (st === 'parsing_turns' || st === 'rendering' || msg.includes('parsing') || msg.includes('script')) {
        return 'parsing';
    }
    return 'synthesis';
}
