/**
 * @module hooks/useRunningWork
 * The step that is running: what it is, since when, and how to stop it. Steps started by their
 * own button and Autopilot runs stop through the same button; Audio Autopilot has its own switch,
 * and a recording started by its own button (`hooks/audioJob`) is named when nothing else runs.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { describeRunningWork, type RunningWork, type RunningWorkText } from '@/domain/story';
import { modelCallsStopped, onModelHoldChange, resumeModelCalls, stopModelCalls } from '@/services/llm';
import { useAudioStore } from '@/stores/useAudioStore';

export interface UseRunningWorkParams {
    loading: boolean;
    loadingStep: string;
    work: RunningWork | null;
    continuousAutopilot: boolean;
    toggleAutopilot: () => void;
    isAudioAutopilotRunning: boolean;
    toggleAudioAutopilot: () => void;
}

export interface UseRunningWorkResult extends RunningWorkText {
    isRunning: boolean;
    /** When the work named by `title` began. */
    since: number;
    /** True from the press until the step has let go. */
    isStopping: boolean;
    stop: () => void;
    /** What a screen reader says as this changes; '' until something has run. */
    announcement: string;
}

/** True from a Stop press until the step that was running has let go. */
export function useIsStopping(): boolean {
    return useSyncExternalStore(onModelHoldChange, modelCallsStopped);
}

export function useRunningWork({
    loading,
    loadingStep,
    work,
    continuousAutopilot,
    toggleAutopilot,
    isAudioAutopilotRunning,
    toggleAudioAutopilot
}: UseRunningWorkParams): UseRunningWorkResult {
    const isStopping = useIsStopping();
    const startedJob = useAudioStore((state) => state.audioJob);
    const isStoryOrRunRunning = loading || continuousAutopilot || isAudioAutopilotRunning || isStopping;
    const audioJob = isStoryOrRunRunning ? null : startedJob;
    const isRunning = isStoryOrRunRunning || audioJob !== null;
    const isRecording = isAudioAutopilotRunning && !continuousAutopilot;
    const text = isRecording
        ? { title: 'Recording the audio', detail: loadingStep }
        : audioJob
          ? { title: audioJob.title, detail: audioJob.detail }
          : describeRunningWork(loadingStep, work);
    const clock = useRef({ title: '', since: 0 });
    if (!isRunning) clock.current = { title: '', since: 0 };
    else if (clock.current.title !== text.title) clock.current = { title: text.title, since: Date.now() };

    // An Autopilot run lets calls through again itself; nobody else does it for a single step.
    const isStepHeld = useRef(false);
    const isManualStep = loading && !continuousAutopilot && !isRecording;
    useEffect(() => {
        if (loading || !isStepHeld.current) return;
        isStepHeld.current = false;
        resumeModelCalls();
    }, [loading, isStopping]);

    const [wasStopped, setWasStopped] = useState(false);
    useEffect(() => {
        if (isRunning) setWasStopped(false);
    }, [isRunning]);

    const stop = useCallback(() => {
        setWasStopped(true);
        if (continuousAutopilot) {
            toggleAutopilot();
        } else if (isManualStep) {
            isStepHeld.current = true;
            stopModelCalls({ hold: true });
        } else if (audioJob) {
            audioJob.stop();
        } else {
            toggleAudioAutopilot();
        }
    }, [continuousAutopilot, isManualStep, audioJob, toggleAutopilot, toggleAudioAutopilot]);

    const announcement = isStopping ? 'Stopping' : isRunning ? text.title : wasStopped ? 'Stopped' : '';
    return { ...text, isRunning, since: clock.current.since, isStopping, stop, announcement };
}
