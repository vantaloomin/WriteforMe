/**
 * @module hooks/audioAutopilotLoopSupport
 * Inner closures of the Audio Autopilot production loop: the initial progress
 * state, the pending-finalize flusher, and the per-scene progress handler.
 * Bodies are verbatim modulo mechanical substitutions: loop counters are
 * reached through callbacks/getters and the pending-finalize slot through a
 * shared holder object, so the loop effect keeps its exact behavior.
 */

import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { mapAudioStageToCanonical, type AudioRun } from '@/domain/story';
import type { ExportedSceneAudioResult } from '@/services/audio';
import type { AudioPipelineWindowGlobals } from './audioProductionTypes';
import type { AudioStoryRecord, ToastOptionsLike } from './useVoiceManagement';

type ShowToastFn = (
    message: string,
    variant?: 'success' | 'error' | 'info' | 'warning',
    options?: ToastOptionsLike | null
) => void;

export const NEW_AUDIO_RUN: AudioRun = {
    status: 'running',
    currentSeqIdx: null,
    currentSceneIdx: null,
    activeStageId: 'parsing',
    stagePct: 0,
    chunkCurrent: null,
    chunkTotal: null,
    activeSpeaker: null,
    problems: {}
};

export interface PendingFinalizeJobHolder {
    job: PendingFinalizeJob | null;
}

export interface PendingFinalizeJob {
    seqIdx: number;
    sceneIdx: number;
    sId: string;
    promise: Promise<ExportedSceneAudioResult>;
}

export interface PendingFinalizeFlusherDeps {
    holder: PendingFinalizeJobHolder;
    setAudioAutopilotProgressRef: MutableRefObject<
        Dispatch<SetStateAction<AudioRun | null>>
    >;
    showToastRef: MutableRefObject<ShowToastFn>;
    win: AudioPipelineWindowGlobals;
    getFreshStory: () => AudioStoryRecord | null;
    onSceneProcessed: () => void;
    onSceneFailed: () => void;
}

export function createPendingFinalizeFlusher(deps: PendingFinalizeFlusherDeps) {
    const {
        holder,
        setAudioAutopilotProgressRef,
        showToastRef,
        win,
        getFreshStory,
        onSceneProcessed,
        onSceneFailed
    } = deps;

    const flushPendingFinalize = async (markAsDone = false): Promise<void> => {
        if (!holder.job) return;
        const job = holder.job;
        holder.job = null;
        try {
            await job.promise;
            onSceneProcessed();
            if (markAsDone) {
                setAudioAutopilotProgressRef.current((prev) =>
                    prev && { ...prev, activeStageId: 'done', stagePct: 100, activeSpeaker: null }
                );
            }
        } catch (finErr) {
            const errName =
                finErr && typeof finErr === 'object'
                    ? (finErr as { name?: string }).name
                    : undefined;
            const errMessage =
                finErr instanceof Error ? finErr.message : String(finErr);
            if (errName === 'AbortError' || errMessage === 'Aborted') {
                return;
            }
            onSceneFailed();
            setAudioAutopilotProgressRef.current((prev) =>
                prev && { ...prev, problems: { ...prev.problems, [job.sId]: errMessage } }
            );
            console.error(
                `[Audio Autopilot] Error finalizing Scene ${job.seqIdx + 1}.${job.sceneIdx + 1}:`,
                finErr
            );
            if (typeof win.logAudioDramaPipelineStageError === 'function') {
                win.logAudioDramaPipelineStageError(
                    'audio_autopilot_scene',
                    `Audio Autopilot failed on Scene ${job.seqIdx + 1}.${job.sceneIdx + 1}`,
                    finErr,
                    {
                        storyId: getFreshStory()?.id,
                        seqIdx: job.seqIdx,
                        sceneIdx: job.sceneIdx
                    }
                );
            }
            showToastRef.current(
                `Scene ${job.seqIdx + 1}.${job.sceneIdx + 1} got no audio: ${errMessage}`,
                'warning'
            );
        }
    };

    return flushPendingFinalize;
}

export interface SceneProgressHandlerDeps {
    isCancelled: () => boolean;
    abortController: AbortController;
    sIdx: number;
    scIdx: number;
    setAudioAutopilotProgressRef: MutableRefObject<
        Dispatch<SetStateAction<AudioRun | null>>
    >;
    setLoadingStepRef: MutableRefObject<Dispatch<SetStateAction<string>>>;
}

export function createSceneProgressHandler(deps: SceneProgressHandlerDeps) {
    const {
        isCancelled,
        abortController,
        sIdx,
        scIdx,
        setAudioAutopilotProgressRef,
        setLoadingStepRef
    } = deps;

    return ({
        current,
        total,
        stage,
        speaker,
        message,
        chunkCurrent,
        chunkTotal
    }: Record<string, unknown>) => {
        if (isCancelled() || abortController.signal.aborted) return;
        const sceneLabel = `Scene ${sIdx + 1}.${scIdx + 1}`;
        const stageStr = String(stage || '');
        const msgStr = message ? String(message) : '';
        const speakerStr = speaker ? String(speaker) : '';
        const curNum =
            typeof current === 'number' ? current : 0;
        const totNum = typeof total === 'number' ? total : 0;
        const mappedStageId = mapAudioStageToCanonical(
            stageStr,
            msgStr
        );
        let computedStagePct = 50;
        if (mappedStageId === 'done') computedStagePct = 100;
        else if (mappedStageId === 'archiving')
            computedStagePct = 95;
        else if (mappedStageId === 'mastering')
            computedStagePct = 86;
        else if (mappedStageId === 'casting')
            computedStagePct = 20;
        else if (mappedStageId === 'parsing')
            computedStagePct = 8;
        else if (stageStr === 'synthesizing' && totNum > 0) {
            computedStagePct = Math.min(
                82,
                Math.max(25, Math.round(25 + (curNum / totNum) * 55))
            );
        } else if (
            typeof current === 'number' &&
            totNum > 0 &&
            curNum <= totNum
        ) {
            computedStagePct = Math.min(
                95,
                Math.max(10, Math.round((curNum / totNum) * 100))
            );
        }

        const resolvedChunkCur =
            typeof chunkCurrent === 'number'
                ? chunkCurrent
                : stageStr === 'synthesizing' &&
                    typeof current === 'number'
                  ? current
                  : null;
        const resolvedChunkTot =
            typeof chunkTotal === 'number'
                ? chunkTotal
                : stageStr === 'synthesizing' &&
                    typeof total === 'number'
                  ? total
                  : null;

        setAudioAutopilotProgressRef.current((prev) =>
            prev
                ? {
                      ...prev,
                      activeStageId: mappedStageId,
                      stagePct: computedStagePct,
                      chunkCurrent:
                          resolvedChunkCur !== null
                              ? resolvedChunkCur
                              : prev.chunkCurrent,
                      chunkTotal:
                          resolvedChunkTot !== null
                              ? resolvedChunkTot
                              : prev.chunkTotal,
                      activeSpeaker:
                          speakerStr ||
                          (mappedStageId === 'synthesis'
                              ? prev.activeSpeaker
                              : null)
                  }
                : prev
        );

        const isRecording = stageStr === 'synthesizing' && Number(totNum) > 0;
        setLoadingStepRef.current(isRecording ? `${sceneLabel}, line ${curNum} of ${totNum}` : sceneLabel);
    };
}
