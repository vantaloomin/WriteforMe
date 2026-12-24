import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
    PipelineView,
    type PipelineAudioProgress,
    type PipelinePromptLogEntry
} from '@/views';
import type { StoryProgress } from '@/hooks';
import type { Story } from '@/types';
import { buildSampleWriterStory } from './helpers/writerPipelineFixtures';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

function renderIntoRoot(element: React.ReactElement): void {
    act(() => {
        root.render(element);
    });
}

function findButton(text: string): HTMLButtonElement {
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes(text)
    );
    if (!btn) {
        throw new Error(`Button containing "${text}" not found`);
    }
    return btn;
}


describe('Phase 5F: PipelineView', () => {
    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.restoreAllMocks();
    });

    it('renders PipelineView across its Story, Audio and All Steps tabs', () => {
        const setView = vi.fn();
        const setSelectedSequence = vi.fn();
        const setSelectedScene = vi.fn();
        const handleAutopilot = vi.fn();
        const playSceneAudio = vi.fn();
        const setInspectedStepId = vi.fn();
        const openLogDetailModal = vi.fn();

        const pipelineStory: Story = {
            ...buildSampleWriterStory(),
            core_thematic_argument: 'Memory survives only when spoken aloud.'
        };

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
                { id: 'cast', label: 'Cast and world', state: 'done', detail: '2 characters', view: 'cast', madeBy: [] }
            ],
            nextUp: { elementType: 'scene', seqIdx: 0, sceneIdx: 1, title: 'Scene 1.2, Aftermath at Dawn' }
        };

        const audioProgress: PipelineAudioProgress = {
            overallPct: 50,
            totalDrafted: 2,
            readyCount: 1,
            staleCount: 1,
            totalDurationSec: 95,
            backendLabel: 'Kokoro Neural TTS',
            castCount: 2,
            voicedCastCount: 2,
            narratorReady: true,
            allAudioComplete: false,
            nextAudioScene: {
                seqIdx: 0,
                seqTitle: 'The Cold Pier',
                label: 'S1.2',
                title: 'Aftermath at Dawn',
                status: 'stale'
            },
            latestSavedAudio: {
                seqIdx: 0,
                sceneIdx: 0,
                seqTitle: 'The Cold Pier',
                label: 'S1.1',
                sceneTitle: 'Signal Fire',
                durationSec: 95,
                sizeBytes: 1524000,
                cueCount: 12
            },
            sequences: [
                {
                    seqIdx: 0,
                    number: 1,
                    title: 'The Cold Pier',
                    scenes: [
                        {
                            seqIdx: 0,
                            sceneIdx: 0,
                            label: 'S1.1',
                            title: 'Signal Fire',
                            status: 'ready',
                            durationSec: 95
                        },
                        {
                            seqIdx: 0,
                            sceneIdx: 1,
                            label: 'S1.2',
                            title: 'Aftermath at Dawn',
                            status: 'stale',
                            durationSec: 0
                        }
                    ]
                }
            ],
            stages: {
                parsing: 'done',
                casting: 'done',
                synthesis: 'standby',
                mastering: 'standby',
                archiving: 'in_progress'
            }
        };

        const promptLog: PipelinePromptLogEntry[] = [
            {
                id: 'log_1',
                stepId: 1,
                timestamp: '10:05:12',
                function: 'initStory() - Tier 0.1',
                status: 'success',
                durationSec: 4.2,
                thinkingTokens: 120,
                responseTokens: 450,
                prompt: 'Initialize story concept and thematic argument'
            }
        ];

        const PipelineHarness: React.FC = () => {
            const [displayMode, setDisplayMode] = useState<string>('stage');
            const [viewMode, setViewMode] = useState<string>('detailed');
            return (
                <PipelineView
                    view="pipeline"
                    setView={setView}
                    story={pipelineStory}
                    setSelectedSequence={setSelectedSequence}
                    setSelectedScene={setSelectedScene}
                    setSettingsTab={vi.fn()}
                    loading={false}
                    loadingStep=""
                    currentPipelineStep={1}
                    inspectedStepId={1}
                    setInspectedStepId={setInspectedStepId}
                    pipelineViewMode={viewMode}
                    setPipelineViewMode={setViewMode}
                    pipelineDisplayMode={displayMode}
                    setPipelineDisplayMode={setDisplayMode}
                    activePipelineWork={null}
                    promptLog={promptLog}
                    continuousAutopilot={false}
                    handleAutopilot={handleAutopilot}
                    storyProgress={storyProgress}
                    audioProgress={audioProgress}
                    isAudioAutopilotRunning={false}
                    isAudioAutopilotQueued={false}
                    audioAutopilotProgress={null}
                    handleToggleAudioAutopilot={vi.fn()}
                    isAnyAudioPlaying={false}
                    playSceneAudio={playSceneAudio}
                    stopAllAudioPlayback={vi.fn()}
                    enterReaderMode={vi.fn()}
                    openLogDetailModal={openLogDetailModal}
                    copyVerboseLogToClipboard={vi.fn()}
                    showToast={vi.fn()}
                />
            );
        };

        renderIntoRoot(<PipelineHarness />);

        // Story
        expect(container.textContent).toContain('6% written');
        expect(container.textContent).toContain('1 of about 16 scenes');
        expect(container.textContent).toContain('1. The Cold Pier');
        act(() => {
            findButton('Scene 1.2, Aftermath at Dawn').click();
        });
        expect(setSelectedSequence).toHaveBeenCalledWith(0);
        expect(setSelectedScene).toHaveBeenCalledWith(1);
        act(() => {
            findButton('Cast and world').click();
        });
        expect(setView).toHaveBeenLastCalledWith('cast');
        act(() => {
            findButton('Start Autopilot').click();
        });
        expect(handleAutopilot).toHaveBeenCalledTimes(1);

        // Audio
        act(() => {
            findButton('Audio').click();
        });
        expect(container.textContent).toContain('Multi-Voice Audio Drama Production');
        expect(container.textContent).toContain('Kokoro Neural TTS');

        act(() => {
            findButton('S1.1').click();
        });
        expect(playSceneAudio).toHaveBeenCalledWith(0, 0, { autoplay: true, follow: false });

        // All Steps, then only the main ones
        act(() => {
            findButton('All Steps').click();
        });
        expect(container.textContent).toContain('Conceptual Development Agent');
        expect(container.textContent).toContain('Story Arc Reviewer');

        act(() => {
            findButton('Simplified').click();
        });
        expect(container.textContent).not.toContain('Story Arc Reviewer');

        // Dossier button in Step Inspector
        act(() => {
            findButton('Dossier').click();
        });
        expect(openLogDetailModal).toHaveBeenCalledWith('verbose', promptLog[0]);
    });
});
