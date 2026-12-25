/**
 * @module views/logs/LogsEntryRow
 * One entry of the log on one or two lines: what ran, what it used, and why it failed if it did.
 * Everything else is in the window that a press on the row opens. A pause has no window.
 */

import { WorkingMark } from '@/components';
import { pipelineStepTitle } from '@/config';
import {
    costOfLogEntry,
    formatCallCost,
    formatTokenCount,
    logCallName,
    logDuration,
    logEntryKind,
    logFailureReason,
    logStatus,
    logTokens,
    logWaitText
} from '@/domain/story';
import { COST_BILLED, COST_ESTIMATED } from './LogCallFigures';
import type { LogsViewEntry } from './logsTypes';

interface LogsEntryRowProps {
    entry: LogsViewEntry;
    /** True when the log holds calls to more than one model; a name every row shares says nothing. */
    showModel: boolean;
    onOpen: () => void;
}

/** On a phone the figures follow each other on the second line; on a wide screen each has a column. */
const FIGURE = 'whitespace-nowrap md:row-start-1 md:text-right md:text-sm md:text-ink-700';

export function LogsEntryRow({ entry, showModel, onOpen }: LogsEntryRowProps) {
    const kind = logEntryKind(entry);
    if (kind === 'wait') {
        return (
            <li className="flex justify-between gap-4 px-4 py-2.5 text-xs text-ink-500">
                <span className="min-w-0 break-words">{logWaitText(entry)}</span>
                <span className="tabular-nums whitespace-nowrap">{entry.timestamp}</span>
            </li>
        );
    }

    const name = logCallName(entry.function);
    const reason = logFailureReason(entry);
    const step = pipelineStepTitle(entry.stepId);
    const cost = costOfLogEntry(entry);
    const tokens = logTokens(entry);
    const retried = Number(entry.attempts) > 1;

    return (
        <li>
            <button
                type="button"
                onClick={onOpen}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_7rem_5rem_6rem_6rem] items-baseline gap-x-4 gap-y-0.5 px-4 py-3 text-left hover:bg-wash transition-colors cursor-pointer"
            >
                <span className="min-w-0 flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="min-w-0 break-words font-bold text-ink-900">{name}</span>
                    {entry.status === 'pending' && <WorkingMark label="Running now" size={12} />}
                    {reason && (
                        <span className={entry.isStopped ? 'text-ink-600' : 'font-bold text-blush-700'}>
                            {logStatus(entry)}
                        </span>
                    )}
                    {retried && !reason && <span className="text-ember-700">{entry.attempts} tries</span>}
                </span>
                <span className="whitespace-nowrap text-right text-xs tabular-nums text-ink-500 md:col-start-5">
                    {entry.timestamp}
                </span>
                <span className="col-span-2 flex flex-wrap gap-x-3 text-xs tabular-nums text-ink-500 md:contents">
                    <span className="min-w-0 break-words md:col-start-1 md:row-start-2">
                        {step}
                        {showModel && entry.modelUsed && (
                            <span className={step ? 'ml-3' : ''}>
                                {entry.modelUsed.slice(entry.modelUsed.lastIndexOf('/') + 1)}
                            </span>
                        )}
                    </span>
                    {tokens > 0 && (
                        <span
                            className={`${FIGURE} md:col-start-2`}
                            title={`${tokens.toLocaleString()} tokens`}
                        >
                            {formatTokenCount(tokens)} tokens
                        </span>
                    )}
                    {cost && (
                        <span
                            className={`${FIGURE} md:col-start-3`}
                            title={cost.exact ? COST_BILLED : COST_ESTIMATED}
                            data-testid="log-entry-cost"
                        >
                            {formatCallCost(cost)}
                        </span>
                    )}
                    <span className={`${FIGURE} md:col-start-4`}>{logDuration(entry)}</span>
                </span>
                {reason && (
                    <span
                        className={`col-span-full line-clamp-2 break-words text-xs md:row-start-3 ${entry.isStopped ? 'text-ink-600' : 'text-blush-700'}`}
                    >
                        {reason}
                    </span>
                )}
            </button>
        </li>
    );
}
