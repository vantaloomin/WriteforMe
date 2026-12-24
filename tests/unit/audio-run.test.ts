import { describe, expect, it } from 'vitest';
import { describeAudioRun } from '@/domain/audio';

const run = (facts: Partial<Parameters<typeof describeAudioRun>[0]>): string =>
    describeAudioRun({ scenes: 12, replaced: 0, words: 18_000, voices: 'Kokoro TTS', ...facts });

describe('describeAudioRun', () => {
    it('says how much there is to record, how long that is, and with which voices', () => {
        expect(run({})).toBe('12 scenes, about 2 hours of audio.\n\nVoices: Kokoro TTS');
    });

    it.each([
        [100, '1 minute'],
        [900, '6 minutes'],
        [3_900, '25 minutes'],
        [8_400, '1 hour'],
        [24_000, '2.5 hours']
    ])('rounds %i words to %s', (words, time) => {
        expect(run({ words })).toContain(`about ${time} of audio`);
    });

    it('says when older audio is replaced', () => {
        expect(run({ replaced: 3 })).toContain('of audio. Replaces the older audio of 3.');
        expect(run({ replaced: 12 })).toContain('Replaces their older audio.');
        expect(run({ scenes: 1 })).toContain('1 scene, about');
    });
});
