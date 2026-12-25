import { describe, expect, it } from 'vitest';
import { audioProgress, describeRecording, type AudioProgressInput, type AudioRun } from '@/domain/story';

const run = (over: Partial<AudioRun> = {}): AudioRun => ({
    status: 'running',
    currentSeqIdx: 1,
    currentSceneIdx: 0,
    activeStageId: 'synthesis',
    stagePct: 50,
    chunkCurrent: 4,
    chunkTotal: 12,
    activeSpeaker: 'Mara',
    problems: {},
    ...over
});

/** Four written scenes in two sequences, one scene and one sequence without text. */
const input = (over: Partial<AudioProgressInput> = {}): AudioProgressInput => ({
    story: {
        cast: [
            { id: 'C1', name: 'Mara', vocal_cadence: 'Low and dry.' },
            { id: 'C2', name: 'Tomas' }
        ],
        sequences: [
            { number: 1, title: 'Salt' },
            { number: 2, title: 'Ink' },
            { number: 3, title: 'Tide' }
        ],
        scenes: {
            '0': [{ title: 'Signal Fire' }, { title: 'The Ledger' }, { title: 'Not written' }],
            '1': [{ title: 'Low Water' }, { title: 'The Pier' }],
            '2': [{ title: 'Later' }]
        },
        prose: {
            '0-0': 'Text.',
            '0-1': { draft: 'Text.' },
            '1-0': { final: 'Text.' },
            '1-1': { draft: 'Text.' }
        }
    } as never,
    recordings: { '0-0': { durationSec: 95 }, '0-1': { durationSec: 60 } },
    statusOf: (seqIdx, sceneIdx) =>
        seqIdx === 0
            ? sceneIdx === 0
                ? { status: 'ready' }
                : { status: 'stale', reason: 'prose_changed' }
            : { status: 'none' },
    run: null,
    isRunning: false,
    settings: null,
    ...over
});

describe('how much of a story is recorded', () => {
    it('counts written scenes only, and a recording only while it matches the text', () => {
        const progress = audioProgress(input());
        expect(progress).toMatchObject({ pct: 25, writtenScenes: 4, readyScenes: 1, seconds: 95 });
        expect(progress).toMatchObject({ castCount: 2, voicedCount: 1 });
        expect(progress.sequences.map(({ title }) => title)).toEqual(['Salt', 'Ink']);
        expect(
            progress.sequences.flatMap(({ scenes }) => scenes.map(({ number, state }) => [number, state]))
        ).toEqual([
            ['1.1', 'ready'],
            ['1.2', 'text_changed'],
            ['2.1', 'open'],
            ['2.2', 'open']
        ]);
        expect(progress.next).toMatchObject({ number: '1.2', title: 'The Ledger' });
    });

    it('tells a changed voice from a changed text', () => {
        const progress = audioProgress(
            input({ statusOf: () => ({ status: 'stale', reason: 'voice_changed' }) })
        );
        expect(progress.next?.state).toBe('voice_changed');
    });

    it('shows the scene that is recorded now, and counts what it has so far', () => {
        const progress = audioProgress(input({ run: run(), isRunning: true }));
        expect(progress.sequences[1].scenes[0].state).toBe('recording');
        expect(progress.pct).toBe(38);
    });

    it('keeps why a scene failed after the run, and offers it after those that were not tried', () => {
        const progress = audioProgress(
            input({ run: run({ status: 'complete', problems: { '0-1': 'No voice' } }) })
        );
        expect(progress.sequences[0].scenes[1]).toMatchObject({ state: 'failed', problem: 'No voice' });
        expect(progress.next?.number).toBe('2.1');
    });

    it('is empty for a story without text', () => {
        expect(audioProgress(input({ story: null }))).toMatchObject({ pct: 0, writtenScenes: 0, next: null });
    });
});

describe('what a recording is at', () => {
    it('names the line and who speaks it', () => {
        expect(describeRecording(run())).toBe('Line 4 of 12, Mara');
        expect(describeRecording(run({ chunkTotal: null }))).toBe('Mara');
        expect(describeRecording(run({ activeStageId: 'mastering' }))).toBe('Mixing');
        expect(describeRecording(null)).toBe('');
    });
});
