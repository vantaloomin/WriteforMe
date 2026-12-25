/**
 * @module views/pipeline/PipelineRows
 * What a tab is made of besides its scenes, and how much of it is there. Each row opens its screen.
 */

import { CheckCircle2, ChevronRight, WorkingMark } from '@/components';

type RowState = 'done' | 'started' | 'open';

export interface PipelineRow {
    id: string;
    label: string;
    detail: string;
    /** Left out for a row that is a choice and not work to do. */
    state?: RowState;
    isRunning?: boolean;
    onOpen: () => void;
}

const STATE_WORDS: Record<RowState, string> = { done: 'Done', started: 'Started', open: 'Not started' };

function RowMark({ state, isRunning }: Pick<PipelineRow, 'state' | 'isRunning'>) {
    if (isRunning) return <WorkingMark label="Running now" size={16} />;
    // Keeps the labels of the rows in one line.
    if (!state) return <span className="w-4 shrink-0" />;
    const word = STATE_WORDS[state];
    return (
        <span
            role="img"
            aria-label={word}
            title={word}
            className="w-4 h-4 inline-flex items-center justify-center shrink-0"
        >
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

export function PipelineRows({ rows }: { rows: PipelineRow[] }) {
    return (
        <ul className="rounded-2xl bg-surface border border-edge shadow-sm divide-y divide-edge overflow-hidden">
            {rows.map((row) => (
                <li key={row.id}>
                    <button
                        type="button"
                        onClick={row.onOpen}
                        className="w-full min-h-12 px-4 sm:px-5 py-2.5 flex items-center gap-3 text-left text-sm hover:bg-wash transition-colors cursor-pointer"
                    >
                        <RowMark state={row.state} isRunning={row.isRunning} />
                        <span className={row.state === 'open' ? 'text-ink-600' : 'font-bold text-ink-900'}>
                            {row.label}
                        </span>
                        <span className="ml-auto text-ink-600 text-right">{row.detail}</span>
                        <ChevronRight size={14} className="text-ink-500 shrink-0" />
                    </button>
                </li>
            ))}
        </ul>
    );
}
