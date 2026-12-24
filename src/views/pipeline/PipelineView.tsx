/**
 * @module views/pipeline/PipelineView
 * Live Progress (`view === 'pipeline'`) in three tabs: Story (`stage`), Audio (`audio`) and
 * All Steps (`graph`).
 */

import React from 'react';
import { VIEW_LABELS } from '@/config';
import { BookOpen, GitBranch, Headphones, Workflow } from '@/components';
import { describeRunningWork, getRecentStoryArtifacts } from '@/domain/story';
import { PipelineAudioMode } from './PipelineAudioMode';
import { PipelineGraphMode } from './PipelineGraphMode';
import { PipelineNovelMode } from './PipelineNovelMode';
import type { PipelineViewProps, PipelineWorkTarget } from './pipelineTypes';

export const PipelineView: React.FC<PipelineViewProps> = ({
    view,
    setView,
    story,
    setSelectedSequence,
    setSelectedScene,
    setSettingsTab,
    loading,
    loadingStep,
    currentPipelineStep,
    inspectedStepId,
    setInspectedStepId,
    pipelineViewMode,
    setPipelineViewMode,
    pipelineDisplayMode,
    setPipelineDisplayMode,
    activePipelineWork,
    promptLog,
    continuousAutopilot,
    handleAutopilot,
    storyProgress,
    audioProgress,
    isAudioAutopilotRunning,
    isAudioAutopilotQueued,
    audioAutopilotProgress,
    handleToggleAudioAutopilot,
    isAnyAudioPlaying,
    playSceneAudio,
    stopAllAudioPlayback,
    enterReaderMode,
    openLogDetailModal,
    copyVerboseLogToClipboard,
    showToast
}) => {
    if (view !== 'pipeline') return null;

    const artifacts = getRecentStoryArtifacts(story);
    const isNovelGenerating = Boolean(continuousAutopilot || (loading && !isAudioAutopilotRunning));

    const runningText = isNovelGenerating ? describeRunningWork(loadingStep, activePipelineWork) : null;

    const openWork = (target: PipelineWorkTarget) => {
        if (target.elementType === 'scene' && target.seqIdx !== undefined && target.sceneIdx !== undefined) {
            setSelectedSequence(target.seqIdx);
            setSelectedScene(target.sceneIdx);
            setView('writer');
        } else if (target.elementType === 'sequence' && target.seqIdx !== undefined) {
            setSelectedSequence(target.seqIdx);
            setView('sequence_dashboard');
        } else if (target.elementType === 'character' || target.elementType === 'story') {
            setView('cast');
        } else if (target.elementType === 'editorial') {
            setView('editorial');
        } else if (target.elementType === 'act' || target.elementType === 'sequence') {
            setView('structure');
        } else {
            setView('dashboard');
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 bg-surface rounded-2xl border border-edge shadow-sm">
                <div className="space-y-1 min-w-0">
                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink-900 flex items-center gap-2.5">
                        <Workflow className="text-gold-ink shrink-0" />
                        <span>{VIEW_LABELS.pipeline}</span>
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex flex-wrap bg-mist-100 p-1 rounded-xl border border-edge-strong gap-0.5">
                        <button
                            type="button"
                            aria-pressed={pipelineDisplayMode === 'stage'}
                            onClick={() => setPipelineDisplayMode('stage')}
                            className={`max-md:min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                pipelineDisplayMode === 'stage'
                                    ? 'bg-btn text-btn-ink shadow-2xs'
                                    : 'text-ink-600 hover:text-ink-900'
                            }`}
                        >
                            <BookOpen size={13} />
                            <span>Story</span>
                        </button>
                        <button
                            type="button"
                            aria-pressed={pipelineDisplayMode === 'audio'}
                            onClick={() => setPipelineDisplayMode('audio')}
                            className={`max-md:min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                pipelineDisplayMode === 'audio'
                                    ? 'bg-btn text-btn-ink shadow-2xs'
                                    : 'text-ink-600 hover:text-ink-900'
                            }`}
                        >
                            <Headphones size={13} />
                            <span>Audio</span>
                            {isAudioAutopilotRunning ? (
                                <span className="w-1.5 h-1.5 rounded-full bg-gold animate-ping ml-0.5" />
                            ) : isAudioAutopilotQueued ? (
                                <span className="font-normal">Queued</span>
                            ) : audioProgress.totalDrafted > 0 ? (
                                <span
                                    className={`text-[0.625rem] font-mono px-1.5 py-0.5 rounded-full ${
                                        pipelineDisplayMode === 'audio'
                                            ? 'bg-white/15 text-btn-ink'
                                            : 'bg-surface text-ink-600 border border-edge'
                                    }`}
                                >
                                    {audioProgress.readyCount}/{audioProgress.totalDrafted}
                                </span>
                            ) : null}
                        </button>
                        <button
                            type="button"
                            aria-pressed={pipelineDisplayMode === 'graph'}
                            onClick={() => setPipelineDisplayMode('graph')}
                            className={`max-md:min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                pipelineDisplayMode === 'graph'
                                    ? 'bg-btn text-btn-ink shadow-2xs'
                                    : 'text-ink-600 hover:text-ink-900'
                            }`}
                        >
                            <GitBranch size={13} />
                            <span>All Steps</span>
                        </button>
                    </div>

                    {/* Flowchart Detailed/Simplified toggle (Visible only in graph mode) */}
                    {pipelineDisplayMode === 'graph' && (
                        <div className="flex bg-mist-100 p-1 rounded-xl border border-edge-strong">
                            <button
                                type="button"
                                onClick={() => setPipelineViewMode('detailed')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    pipelineViewMode === 'detailed'
                                        ? 'bg-btn text-btn-ink shadow-2xs'
                                        : 'text-ink-600 hover:text-ink-900'
                                }`}
                            >
                                Detailed
                            </button>
                            <button
                                type="button"
                                onClick={() => setPipelineViewMode('simplified')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    pipelineViewMode === 'simplified'
                                        ? 'bg-btn text-btn-ink shadow-2xs'
                                        : 'text-ink-600 hover:text-ink-900'
                                }`}
                            >
                                Simplified
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {pipelineDisplayMode === 'stage' && (
                <PipelineNovelMode
                    story={story}
                    runningText={runningText}
                    artifacts={artifacts}
                    isNovelGenerating={isNovelGenerating}
                    activePipelineWork={activePipelineWork}
                    continuousAutopilot={continuousAutopilot}
                    storyProgress={storyProgress}
                    isAudioAutopilotRunning={isAudioAutopilotRunning}
                    openWork={openWork}
                    handleAutopilot={handleAutopilot}
                    enterReaderMode={enterReaderMode}
                    setSelectedSequence={setSelectedSequence}
                    setView={setView}
                />
            )}

            {pipelineDisplayMode === 'audio' && (
                <PipelineAudioMode
                    story={story}
                    audioProgress={audioProgress}
                    isAudioAutopilotRunning={isAudioAutopilotRunning}
                    isAudioAutopilotQueued={isAudioAutopilotQueued}
                    audioAutopilotProgress={audioAutopilotProgress}
                    continuousAutopilot={continuousAutopilot}
                    promptLog={promptLog}
                    isAnyAudioPlaying={isAnyAudioPlaying}
                    handleToggleAudioAutopilot={handleToggleAudioAutopilot}
                    enterReaderMode={enterReaderMode}
                    playSceneAudio={playSceneAudio}
                    stopAllAudioPlayback={stopAllAudioPlayback}
                    setSelectedSequence={setSelectedSequence}
                    setSelectedScene={setSelectedScene}
                    setSettingsTab={setSettingsTab}
                    setView={setView}
                />
            )}

            {pipelineDisplayMode === 'graph' && (
                <PipelineGraphMode
                    loading={loading}
                    currentPipelineStep={currentPipelineStep}
                    inspectedStepId={inspectedStepId}
                    setInspectedStepId={setInspectedStepId}
                    pipelineViewMode={pipelineViewMode}
                    promptLog={promptLog}
                    setView={setView}
                    openLogDetailModal={openLogDetailModal}
                    copyVerboseLogToClipboard={copyVerboseLogToClipboard}
                    showToast={showToast}
                />
            )}
        </div>
    );
};
