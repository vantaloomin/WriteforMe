/**
 * @module views/pipeline/PipelineStepsTab
 * The All steps tab of Live Progress: everything that is done to make a story, in order, and which
 * of it runs now. A step that has called a model opens its last call. See `docs/STORY_STEPS.md`.
 */

import { ChevronRight, Icon, WorkingMark } from '@/components';
import { PIPELINE_STEP_GROUPS, type PipelineStep } from '@/config';
import type { PipelinePromptLogEntry } from './pipelineTypes';

export interface PipelineStepsTabProps {
    /** Null while nothing runs. */
    runningStepId: number | null;
    /** The newest call first. */
    promptLog: PipelinePromptLogEntry[];
    openLogDetailModal: (kind: string, entry: PipelinePromptLogEntry) => void;
}

const ROW = 'w-full px-4 sm:px-5 py-3 flex items-start gap-3 text-left text-sm';

export function PipelineStepsTab({ runningStepId, promptLog, openLogDetailModal }: PipelineStepsTabProps) {
    const row = ({ id, title, summary, iconName }: PipelineStep) => {
        const lastCall = promptLog.find((entry) => entry.stepId === id && !entry.isDelay);
        const hasFailed = lastCall?.status === 'error' || lastCall?.status === 'validation_failed';
        const content = (
            <>
                {runningStepId === id ? (
                    <WorkingMark label="Running now" size={16} />
                ) : (
                    <Icon
                        name={iconName}
                        size={16}
                        className="text-ink-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                    />
                )}
                <span className="min-w-0 flex-1">
                    <span className="font-bold text-ink-900">{title}</span>
                    {hasFailed && runningStepId !== id && (
                        <span className="ml-2 text-blush-700">Failed last time</span>
                    )}
                    <span className="block text-ink-600">{summary}</span>
                </span>
                {lastCall && <ChevronRight size={14} className="text-ink-500 shrink-0 self-center" />}
            </>
        );
        return (
            <li key={id}>
                {lastCall ? (
                    <button
                        type="button"
                        title="Open the last call"
                        onClick={() => openLogDetailModal('verbose', lastCall)}
                        className={`${ROW} hover:bg-wash transition-colors cursor-pointer`}
                    >
                        {content}
                    </button>
                ) : (
                    <div className={ROW}>{content}</div>
                )}
            </li>
        );
    };

    return (
        <div className="lg:columns-2 gap-6 space-y-6 animate-fade-in">
            {PIPELINE_STEP_GROUPS.map(({ title, steps }) => (
                <section key={title} className="break-inside-avoid space-y-2">
                    <h3 className="px-1 font-serif font-bold text-ink-900">{title}</h3>
                    <ul className="rounded-2xl bg-surface border border-edge shadow-sm divide-y divide-edge overflow-hidden">
                        {steps.map(row)}
                    </ul>
                </section>
            ))}
        </div>
    );
}
