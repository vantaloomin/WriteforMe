/**
 * @module views/pipeline/PipelineStorySteps
 * What the story is made of besides its scenes, and what of it is there. Each row opens its screen.
 */

import { CheckCircle2, ChevronRight, WorkingMark } from '@/components';
import type { RunningWork, StoryStep } from '@/domain/story';

const STATE_WORDS: Record<StoryStep['state'], string> = { done: 'Done', started: 'Started', open: 'Not started' };

function StepMark({ state, isRunning }: { state: StoryStep['state']; isRunning: boolean }) {
    if (isRunning) return <WorkingMark label="Running now" size={16} />;
    const word = STATE_WORDS[state];
    return (
        <span role="img" aria-label={word} title={word} className="w-4 h-4 inline-flex items-center justify-center shrink-0">
            {state === 'done' ? (
                <CheckCircle2 size={16} className="text-sage-700" aria-hidden="true" />
            ) : (
                <span
                    className={`w-3.5 h-3.5 rounded-full border-2 ${state === 'started' ? 'border-gold' : 'border-edge-strong'}`}
                    aria-hidden="true"
                />
            )}
        </span>
    );
}

export interface PipelineStoryStepsProps {
    steps: StoryStep[];
    runningWork: RunningWork | null;
    setView: (viewId: string) => void;
}

export function PipelineStorySteps({ steps, runningWork, setView }: PipelineStoryStepsProps) {
    return (
        <ul className="rounded-2xl bg-surface border border-edge shadow-sm divide-y divide-edge overflow-hidden">
            {steps.map((step) => (
                <li key={step.id}>
                    <button
                        type="button"
                        onClick={() => setView(step.view)}
                        className="w-full min-h-12 px-4 sm:px-5 py-2.5 flex items-center gap-3 text-left text-sm hover:bg-wash transition-colors cursor-pointer"
                    >
                        <StepMark
                            state={step.state}
                            isRunning={Boolean(runningWork?.elementType && step.madeBy.includes(runningWork.elementType))}
                        />
                        <span className={step.state === 'open' ? 'text-ink-600' : 'font-bold text-ink-900'}>{step.label}</span>
                        <span className="ml-auto text-ink-600 text-right">{step.detail}</span>
                        <ChevronRight size={14} className="text-ink-500 shrink-0" />
                    </button>
                </li>
            ))}
        </ul>
    );
}
