/**
 * @module views/pipeline/PipelineNovelHero
 * How much of the story is written, what runs now or comes next, and the one button that moves it on.
 */

import { BookOpen, ChevronRight, Feather, Square } from '@/components';
import { VIEW_LABELS } from '@/config';
import { describeWrittenScenes } from '@/domain/story';
import type { PipelineNovelModeProps } from './pipelineTypes';

type PipelineNovelHeroProps = Pick<
    PipelineNovelModeProps,
    | 'runningText'
    | 'isNovelGenerating'
    | 'activePipelineWork'
    | 'continuousAutopilot'
    | 'storyProgress'
    | 'isAudioAutopilotRunning'
    | 'openWork'
    | 'handleAutopilot'
    | 'enterReaderMode'
>;

const MAIN_BUTTON =
    'max-sm:w-full min-h-11 md:min-h-10 px-4 rounded-xl text-sm font-bold bg-btn hover:bg-btn-hover text-btn-ink shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export function PipelineNovelHero({
    runningText,
    isNovelGenerating,
    activePipelineWork,
    continuousAutopilot,
    storyProgress,
    isAudioAutopilotRunning,
    openWork,
    handleAutopilot,
    enterReaderMode
}: PipelineNovelHeroProps) {
    const { writtenPct, writtenScenes, wordsWritten, targetWords, nextUp } = storyProgress;
    const work = runningText ? activePipelineWork : nextUp;
    const title = runningText?.title || nextUp?.title || '';

    return (
        <section className="p-5 sm:p-6 rounded-2xl bg-surface border border-edge shadow-sm space-y-4">
            {writtenScenes > 0 && (
                <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <p className="text-ink-600 text-sm">
                            <strong className="text-2xl sm:text-3xl font-serif text-ink-900 tabular-nums">
                                {writtenPct}%
                            </strong>{' '}
                            written · {describeWrittenScenes(storyProgress)}
                        </p>
                        <p className="text-ink-600 text-sm tabular-nums">
                            {wordsWritten.toLocaleString()}
                            {writtenPct < 100 && ` of ${targetWords.toLocaleString()}`} words
                        </p>
                    </div>
                    <div className="w-full h-2 bg-mist-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gold rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${writtenPct}%` }}
                        />
                    </div>
                </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                {title ? (
                    <button
                        type="button"
                        onClick={() => work && openWork(work)}
                        disabled={!work}
                        className="group min-h-11 min-w-0 flex-1 basis-64 text-left cursor-pointer disabled:cursor-default"
                    >
                        <span className="flex items-baseline gap-2">
                            <span className="text-sm text-ink-500 shrink-0">{runningText ? 'Now' : 'Next'}</span>
                            <span className="font-bold text-ink-900 break-words min-w-0 group-enabled:group-hover:underline">
                                {title}
                                {runningText && activePipelineWork?.sceneTitle && `, ${activePipelineWork.sceneTitle}`}
                            </span>
                            {work && <ChevronRight size={14} className="text-ink-500 shrink-0 self-center" />}
                        </span>
                    </button>
                ) : (
                    <p className="font-bold text-ink-900">Finished</p>
                )}

                {!title ? (
                    <button type="button" onClick={() => enterReaderMode()} className={MAIN_BUTTON}>
                        <BookOpen size={14} className="text-btn-accent" />
                        Open {VIEW_LABELS.reader}
                    </button>
                ) : continuousAutopilot ? (
                    <button
                        type="button"
                        onClick={() => void handleAutopilot()}
                        className="max-sm:w-full min-h-11 md:min-h-10 px-4 rounded-xl text-sm font-bold bg-surface hover:bg-wash border border-edge-strong text-ink-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <Square size={11} className="fill-current" />
                        Stop Autopilot
                    </button>
                ) : (
                    // One step on its own, or a run that is stopping: the header has its Stop.
                    !isNovelGenerating && (
                        <button
                            type="button"
                            onClick={() => void handleAutopilot()}
                            disabled={isAudioAutopilotRunning}
                            className={MAIN_BUTTON}
                        >
                            <Feather size={14} className="text-btn-accent" />
                            Start Autopilot
                        </button>
                    )
                )}
            </div>
        </section>
    );
}
