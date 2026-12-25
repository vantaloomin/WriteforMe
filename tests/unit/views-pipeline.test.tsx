import 'fake-indexeddb/auto';

import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioProgress, AudioRun, AudioScene } from '@/domain/story';
import type { PipelineTab, StoryProgress } from '@/hooks';
import { PipelineView, type PipelinePromptLogEntry, type PipelineViewProps } from '@/views';
import { buildSampleWriterStory } from './helpers/writerPipelineFixtures';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const storyProgress: StoryProgress = {
    writtenPct: 6,
    writtenScenes: 1,
    totalScenes: 16,
    isSceneCountEstimated: true,
    wordsWritten: 14,
    targetWords: 60000,
    sequences: [
        {
            index: 0,
            number: 1,
            actNumber: 1,
            title: 'The Cold Pier',
            isWoven: true,
            totalScenes: 2,
            writtenScenes: 1
        }
    ],
    seqCount: 1,
    formSeqCount: 8,
    wovenSeqCount: 1,
    steps: [
        {
            id: 'cast',
            label: 'Cast and world',
            state: 'done',
            detail: '2 characters',
            view: 'cast',
            madeBy: []
        }
    ],
    nextUp: { elementType: 'scene', seqIdx: 0, sceneIdx: 1, title: 'Scene 1.2, Aftermath at Dawn' }
};

const signalFire: AudioScene = {
    seqIdx: 0,
    sceneIdx: 0,
    number: '1.1',
    title: 'Signal Fire',
    state: 'ready',
    seconds: 95
};
const aftermath: AudioScene = {
    seqIdx: 0,
    sceneIdx: 1,
    number: '1.2',
    title: 'Aftermath at Dawn',
    state: 'text_changed',
    seconds: 80
};

const audio = (over: Partial<AudioProgress> = {}, scenes = [signalFire, aftermath]): AudioProgress => ({
    pct: 50,
    writtenScenes: 2,
    readyScenes: 1,
    seconds: 95,
    engine: 'Kokoro',
    castCount: 3,
    voicedCount: 2,
    next: aftermath,
    sequences: [{ index: 0, number: 1, title: 'The Cold Pier', scenes }],
    ...over
});

const run: AudioRun = {
    status: 'running',
    currentSeqIdx: 0,
    currentSceneIdx: 1,
    activeStageId: 'synthesis',
    stagePct: 30,
    chunkCurrent: 4,
    chunkTotal: 12,
    activeSpeaker: 'Mara',
    problems: {}
};

const call = (
    stepId: number,
    status: string,
    over: Partial<PipelinePromptLogEntry> = {}
): PipelinePromptLogEntry => ({
    id: `log_${stepId}_${status}`,
    stepId,
    status,
    function: 'A call',
    ...over
});

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
});

afterEach(() => {
    act(() => root.unmount());
    host.remove();
});

function render(over: Partial<PipelineViewProps> = {}) {
    const actions = {
        setView: vi.fn(),
        setSelectedSequence: vi.fn(),
        setSelectedScene: vi.fn(),
        setSettingsTab: vi.fn(),
        handleAutopilot: vi.fn(),
        handleToggleAudioAutopilot: vi.fn(),
        playSceneAudio: vi.fn(),
        stopAllAudioPlayback: vi.fn(),
        enterReaderMode: vi.fn(),
        openLogDetailModal: vi.fn()
    };
    const Harness = () => {
        const [tab, setTab] = useState<PipelineTab>('story');
        return (
            <PipelineView
                view="pipeline"
                tab={tab}
                setTab={setTab}
                story={buildSampleWriterStory()}
                loading={false}
                loadingStep=""
                currentPipelineStep={null}
                activePipelineWork={null}
                promptLog={[]}
                continuousAutopilot={false}
                storyProgress={storyProgress}
                audioProgress={audio()}
                audioRun={null}
                isAudioAutopilotRunning={false}
                isAudioAutopilotQueued={false}
                playingScene={null}
                {...actions}
                {...over}
            />
        );
    };
    act(() => root.render(<Harness key={Math.random()} />));
    return actions;
}

function button(text: string): HTMLButtonElement {
    const found = [...host.querySelectorAll('button')].find((item) => item.textContent?.includes(text));
    if (!found) throw new Error(`No button with "${text}"`);
    return found;
}
const press = (text: string) => act(() => button(text).click());
const openTab = (name: string) =>
    act(() => {
        const tab = [...host.querySelectorAll('label')].find((item) => item.textContent === name);
        tab?.querySelector('input')?.click();
    });
const text = () => host.textContent || '';

describe('Live Progress, Story', () => {
    it('opens the scene that comes next, the parts of the story, and starts Autopilot', () => {
        const actions = render();
        expect(text()).toContain('6% written · 1 of about 16 scenes');
        expect(text()).toContain('1. The Cold Pier');
        press('Scene 1.2, Aftermath at Dawn');
        expect(actions.setSelectedSequence).toHaveBeenCalledWith(0);
        expect(actions.setSelectedScene).toHaveBeenCalledWith(1);
        press('Cast and world');
        expect(actions.setView).toHaveBeenLastCalledWith('cast');
        press('Start Autopilot');
        expect(actions.handleAutopilot).toHaveBeenCalledTimes(1);
    });
});

describe('Live Progress, Audio', () => {
    it('says how much is recorded and why the next scene is due, and has one main button', () => {
        const actions = render();
        openTab('Audio');
        expect(text()).toContain('50% recorded · 1 of 2 written scenes');
        expect(text()).toContain(
            'NextScene 1.2, Aftermath at DawnThe text has changed since it was recorded'
        );
        press('Start Audio Autopilot');
        expect(actions.handleToggleAudioAutopilot).toHaveBeenCalledTimes(1);
    });

    it('opens the voices on the Cast page and the engine in Settings', () => {
        const actions = render();
        openTab('Audio');
        expect(button('Voices').textContent).toContain('2 of 3 characters');
        press('Voices');
        expect(actions.setView).toHaveBeenLastCalledWith('cast');
        press('Kokoro');
        expect(actions.setSettingsTab).toHaveBeenCalledWith('audio_drama');
        expect(actions.setView).toHaveBeenLastCalledWith('settings');
    });

    it('plays a scene that is ready, stops the one that plays, and opens any other', () => {
        let actions = render();
        openTab('Audio');
        press('1.1 Signal Fire');
        expect(actions.playSceneAudio).toHaveBeenCalledWith(0, 0, { autoplay: true, follow: false });
        press('1.2 Aftermath at Dawn');
        expect(actions.setView).toHaveBeenLastCalledWith('writer');

        actions = render({ playingScene: { seqIdx: 0, sceneIdx: 0 } });
        openTab('Audio');
        press('1.1 Signal Fire');
        expect(actions.stopAllAudioPlayback).toHaveBeenCalledTimes(1);
        expect(actions.playSceneAudio).not.toHaveBeenCalled();
    });

    it('while it records, says which line, and can be stopped', () => {
        const progress = audio({}, [signalFire, { ...aftermath, state: 'recording' }]);
        render({ audioProgress: progress, audioRun: run, isAudioAutopilotRunning: true, loading: true });
        openTab('Audio');
        expect(text()).toContain('NowScene 1.2, Aftermath at DawnLine 4 of 12, Mara');
        expect(button('Stop Audio Autopilot')).toBeTruthy();
    });

    it('waits for the writing, and has nothing to start without text', () => {
        const none = audio({ pct: 0, writtenScenes: 0, readyScenes: 0, next: null, sequences: [] });
        render({ audioProgress: none });
        openTab('Audio');
        expect(text()).toContain('No scene is written yet');
        expect(text()).not.toContain('%');
        expect(button('Start Audio Autopilot').disabled).toBe(true);

        render({ audioProgress: none, continuousAutopilot: true });
        openTab('Audio');
        expect(button('Record after the writing').disabled).toBe(false);

        render({ audioProgress: none, continuousAutopilot: true, isAudioAutopilotQueued: true });
        openTab('Audio');
        expect(text()).toContain('Starts when the writing is done');
        expect(button('Cancel')).toBeTruthy();
    });

    it('ends with the Reading Room, and says why a scene has no audio', () => {
        const actions = render({
            audioProgress: audio({ pct: 100, readyScenes: 2, next: null }, [
                signalFire,
                { ...aftermath, state: 'ready' }
            ])
        });
        openTab('Audio');
        expect(text()).toContain('Every written scene is recorded');
        press('Open Reading Room');
        expect(actions.enterReaderMode).toHaveBeenCalledTimes(1);

        const failed: AudioScene = {
            ...aftermath,
            state: 'failed',
            problem: 'The voice server did not answer'
        };
        render({ audioProgress: audio({ next: failed }, [signalFire, failed]) });
        openTab('Audio');
        expect(button('1.2 Aftermath at Dawn').textContent).toContain(
            'Failed: The voice server did not answer'
        );
    });
});

describe('Live Progress, All steps', () => {
    it('names every step, marks the running one and opens the last call of a step', () => {
        const latest = call(3, 'success');
        const actions = render({
            loading: true,
            currentPipelineStep: 5,
            promptLog: [
                call(3, 'pending', { isDelay: true }),
                latest,
                call(3, 'error'),
                call(4, 'validation_failed')
            ]
        });
        openTab('All steps');
        expect(button('Story arc').textContent).not.toContain('Failed');
        press('Story arc');
        expect(actions.openLogDetailModal).toHaveBeenCalledWith('verbose', latest);
        expect(button('Story arc check').textContent).toContain('Failed last time');

        const acts = [...host.querySelectorAll('li')].find((row) => row.textContent?.startsWith('Acts'));
        expect(acts?.querySelector('button')).toBeNull();
        expect(acts?.querySelector('[aria-label="Running now"]')).toBeTruthy();
        expect(host.querySelectorAll('[aria-label="Running now"]')).toHaveLength(1);
    });
});
