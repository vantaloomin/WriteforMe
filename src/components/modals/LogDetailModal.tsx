/**
 * @module components/modals/LogDetailModal
 * One entry of the Author's Log at full size: why it failed when it did, then the answer, the
 * thinking, the prompt and the facts of the call, one tab each.
 */

import { useState } from 'react';
import { ChoiceBar } from '@/components/common/ChoiceBar';
import { READER_ICON_BUTTON, ReaderDialog } from '@/components/common/ReaderDialog';
import { Copy, Download } from '@/components/icons';
import { pipelineStepTitle } from '@/config';
import {
    formatVerboseLogEntry,
    logCallName,
    logDuration,
    logEntryKind,
    logFacts,
    logFailureReason,
    logStatus,
    logTabs,
    type LogTab,
    type LogViewEntry
} from '@/domain/story';
import { copyVerboseLogToClipboard, downloadVerboseLogFile } from '@/services/browser';

export interface LogDetailModalProps {
    /** Null while the window is closed. */
    entry: LogViewEntry | null;
    onClose: () => void;
    onStep?: (delta: -1 | 1) => void;
    hasPrevious?: boolean;
    hasNext?: boolean;
    showToast?: (message: string, type?: string) => void;
}

const FOOTER_BUTTON =
    'min-h-11 md:min-h-9 px-3 rounded-lg text-xs font-bold bg-surface hover:bg-wash text-ink-800 border border-edge-strong transition-colors flex items-center gap-1.5';
const DETAILS: LogTab = { id: 'details', label: 'Details', parts: [] };

export function LogDetailModal({ entry, ...rest }: LogDetailModalProps) {
    return entry ? <LogEntryReader entry={entry} {...rest} /> : null;
}

function LogEntryReader({ entry, showToast, ...dialog }: LogDetailModalProps & { entry: LogViewEntry }) {
    // Kept while stepping, so one can read the prompt of call after call.
    const [picked, setPicked] = useState<LogTab['id'] | null>(null);
    const kind = logEntryKind(entry);
    const tabs = [...logTabs(entry), ...(kind === 'call' ? [DETAILS] : [])];
    const tab = tabs.find(({ id }) => id === picked) || tabs[0] || DETAILS;
    const facts = logFacts(entry);
    const name = logCallName(entry.function);
    const reason = kind === 'check' ? '' : logFailureReason(entry);
    const subtitle = [
        logStatus(entry) !== 'Done' && logStatus(entry),
        pipelineStepTitle(entry.stepId),
        entry.timestamp,
        logDuration(entry),
        entry.modelUsed
    ].filter(Boolean);

    const copy = (text: string, what: string): void => {
        copyVerboseLogToClipboard(text, showToast, `Copied the ${what}`);
    };
    const tabText =
        tab.id === 'details'
            ? facts.map(({ label, value }) => `${label}: ${value}`).join('\n')
            : tab.parts.map(({ heading, text }) => (heading ? `${heading}\n\n${text}` : text)).join('\n\n');

    return (
        <ReaderDialog
            {...dialog}
            className="log-entry-reader"
            label={name}
            noun="entry"
            title={name}
            subtitle={subtitle.join(' · ')}
            bar={
                tabs.length > 1 && (
                    <div className="px-4 md:px-6 py-2 border-b border-edge overflow-x-auto no-scrollbar">
                        <ChoiceBar
                            name="Part of this entry"
                            value={tab.id}
                            options={tabs.map(({ id, label }) => ({ value: id, label }))}
                            onChange={setPicked}
                        />
                    </div>
                )
            }
            footer={
                <footer className="flex items-center justify-end gap-2 px-4 md:px-6 py-3 border-t border-edge">
                    <button
                        type="button"
                        className={`${READER_ICON_BUTTON} mr-auto -ml-3`}
                        aria-label="Download as text"
                        title="Download as text"
                        onClick={() =>
                            downloadVerboseLogFile(
                                `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
                                formatVerboseLogEntry(entry)
                            )
                        }
                    >
                        <Download size={16} />
                    </button>
                    {tabs.length > 1 && (
                        <button
                            type="button"
                            className={FOOTER_BUTTON}
                            onClick={() => copy(formatVerboseLogEntry(entry), 'whole entry')}
                        >
                            <Copy size={13} /> Copy everything
                        </button>
                    )}
                    <button
                        type="button"
                        className={FOOTER_BUTTON}
                        onClick={() => copy(tabText, tab.label.toLowerCase())}
                    >
                        <Copy size={13} /> Copy {tab.label.toLowerCase()}
                    </button>
                </footer>
            }
        >
            <div className="flex-1 min-w-0 overflow-y-auto px-4 md:px-6 py-4 space-y-4">
                {reason && (
                    <div
                        className={`rounded-xl px-4 py-3 text-sm space-y-1 break-words ${entry.isStopped ? 'bg-inset text-ink-900' : 'bg-blush-tint text-blush-900'}`}
                    >
                        <p className="font-bold whitespace-pre-wrap">{reason}</p>
                        {entry.actionTaken && <p>{entry.actionTaken}</p>}
                    </div>
                )}
                {tab.id === 'details' ? (
                    <dl className="grid grid-cols-1 md:grid-cols-[10rem_minmax(0,1fr)] gap-x-4 md:gap-y-2 text-sm">
                        {facts.map(({ label, value }, i) => (
                            <div key={`${label}-${i}`} className="contents">
                                <dt className="text-ink-500">{label}</dt>
                                <dd className="text-ink-900 tabular-nums whitespace-pre-wrap break-words mb-2 md:mb-0">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                ) : (
                    tab.parts.map(({ heading, text }) => (
                        <section key={heading || tab.id} className="space-y-1">
                            {heading && <h3 className="text-sm font-bold text-ink-900">{heading}</h3>}
                            <p
                                className={`leading-relaxed text-ink-800 whitespace-pre-wrap break-words ${kind === 'check' ? 'text-sm' : 'font-mono text-xs'}`}
                            >
                                {text}
                            </p>
                        </section>
                    ))
                )}
            </div>
        </ReaderDialog>
    );
}
