/**
 * @module views/logs/LogsEntryRow
 * Single verbose log entry card: status header, attempt chain, and nested entry body.
 */

import React from 'react';
import { AlertTriangle, ArrowUpRight, Brain, CheckCircle2, Clock, Copy, Download, FileText, Layers, MessageSquare, RefreshCw, XCircle } from '@/components/icons';
import { formatVerboseLogEntry } from '@/domain/story';
import { copyVerboseLogToClipboard, downloadVerboseLogFile } from '@/services/browser';
import { LogsEntryBody } from './LogsEntryBody';
import type { LogsViewEntry, LogsViewProps } from './logsTypes';

type LogsEntryRowProps = Pick<
    LogsViewProps,
    | 'openLogDetailModal'
    | 'showToast'
> & {
    entry: LogsViewEntry;
    idx: number;
};

export function LogsEntryRow({
    entry,
    idx,
    openLogDetailModal,
    showToast,
}: LogsEntryRowProps) {
                        const isSuccess = entry.status === 'success';
                        const isDelay = entry.isDelay || entry.status === 'delay';
                        const isValidation = Boolean(entry.isValidation);
                        const isError =
                            entry.status === 'error' ||
                            entry.status === 'validation_failed' ||
                            Boolean(entry.isError);
                        const isAudio =
                            entry.isAudio || entry.category === 'audio' || entry.stepId === 22;
                        const p = entry.parameters || {};

                        const rawAttempt =
                            entry.pipelineAttempt ||
                            entry.attempt ||
                            (entry.function && entry.function.match(/Attempt\s+(\d+)/i)?.[1]);
                        const attemptNum =
                            rawAttempt !== undefined && rawAttempt !== null && rawAttempt !== ''
                                ? Number(rawAttempt)
                                : null;
                        const maxAttempts = entry.pipelineMaxAttempts || 3;

    return (
                            <div
                                key={entry.id ?? idx}
                                className={`bg-surface rounded-2xl border shadow-sm overflow-hidden transition-all ${
                                    isError
                                        ? 'border-2 border-rose-300 dark:border-rose-800/80 border-l-[6px] border-l-rose-600 shadow-md bg-gradient-to-b from-rose-50/50 via-surface to-surface dark:from-rose-950/25 dark:via-surface dark:to-surface'
                                        : isAudio
                                          ? 'border-plum-edge border-l-[5px] border-l-plum-600 bg-gradient-to-b from-plum-tint to-surface shadow-xs'
                                          : isDelay
                                            ? 'border-azure-edge bg-gradient-to-b from-blue-50/20 to-surface'
                                            : isValidation
                                              ? isSuccess
                                                  ? 'border-sage-edge bg-gradient-to-b from-emerald-50/20 to-surface'
                                                  : 'border-rose-300'
                                              : 'border-edge'
                                }`}
                            >
                                <div
                                    className={`p-4 sm:p-5 border-b flex flex-wrap justify-between items-center gap-2 ${
                                        isError
                                            ? 'bg-blush-tint border-blush-edge'
                                            : 'bg-mist-50/70 border-edge-strong'
                                    }`}
                                >
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <span className="text-xs tabular-nums text-ink-500">
                                            {entry.timestamp}
                                        </span>

                                        {(entry.stepTier || entry.stepId) && (
                                            <span
                                                className="text-xs tabular-nums font-bold px-2.5 py-0.5 rounded-full border bg-gold-tint text-gold-ink border-gold-edge flex items-center gap-1 shadow-2xs shrink-0"
                                                title={
                                                    entry.stepTitle
                                                        ? `Step ${entry.stepId || ''}: ${entry.stepTitle}`
                                                        : `Pipeline Step ${entry.stepId || ''}`
                                                }
                                            >
                                                <Layers size={11} className="text-gold-ink shrink-0" />
                                                <span>{entry.stepTier || `Step ${entry.stepId}`}</span>
                                                {entry.stepId && (
                                                    <span className="opacity-70 font-normal">
                                                        #{entry.stepId}
                                                    </span>
                                                )}
                                            </span>
                                        )}

                                        <span
                                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                                                isError
                                                    ? 'text-blush-950 bg-blush-tint-strong border-blush-edge'
                                                    : 'text-ink-800 bg-mist-200/80 border-edge-300'
                                            }`}
                                            title={
                                                entry.stepTitle
                                                    ? `Step ${entry.stepId || ''}: ${entry.stepTitle}`
                                                    : entry.function
                                            }
                                        >
                                            {isError && (
                                                <AlertTriangle
                                                    size={12}
                                                    className="text-blush-600 shrink-0"
                                                />
                                            )}
                                            {entry.function}
                                        </span>

                                        {attemptNum !== null && !Number.isNaN(attemptNum) && (
                                            <span
                                                className={`text-xs tabular-nums font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                                                    attemptNum === 1
                                                        ? 'text-ink-700 bg-mist-200/90 border-edge-300'
                                                        : attemptNum === 2
                                                          ? 'text-ember-900 bg-ember-tint-strong border-ember-edge'
                                                          : 'text-blush-950 bg-blush-tint-strong border-blush-edge'
                                                }`}
                                            >
                                                {attemptNum === 2 && (
                                                    <RefreshCw size={10} className="text-ember-700" />
                                                )}
                                                Attempt {attemptNum}/{maxAttempts}{' '}
                                                {attemptNum === 2
                                                    ? '(Retry)'
                                                    : attemptNum >= 3
                                                      ? '(Escalated)'
                                                      : ''}
                                            </span>
                                        )}

                                        {entry.durationSec !== null &&
                                            entry.durationSec !== undefined && (
                                                <span className="text-xs tabular-nums text-sage-800 bg-sage-tint px-2.5 py-0.5 rounded-full border border-sage-edge flex items-center gap-1 font-bold">
                                                    <Clock size={11} /> {entry.durationSec}s{' '}
                                                    {entry.durationMs ? `(${entry.durationMs}ms)` : ''}
                                                </span>
                                            )}

                                        {Number(entry.attempts) > 1 && (
                                            <span className="text-xs tabular-nums font-bold text-ember-800 bg-ember-tint px-2.5 py-0.5 rounded-full border border-ember-edge">
                                                API Retry {entry.attempts}/{entry.maxRetries || 3}
                                            </span>
                                        )}

                                        {isDelay && (
                                            <span className="text-xs font-bold text-azure-800 bg-azure-tint px-2.5 py-0.5 rounded-full border border-azure-edge">
                                                Waiting
                                            </span>
                                        )}

                                        {isValidation && (
                                            <span
                                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border tabular-nums flex items-center gap-1 ${
                                                    isSuccess
                                                        ? 'text-sage-800 bg-sage-tint border-sage-edge'
                                                        : 'text-white bg-rose-600 border-rose-700 shadow-2xs'
                                                }`}
                                            >
                                                {isSuccess ? (
                                                    <CheckCircle2 size={11} />
                                                ) : (
                                                    <XCircle size={11} />
                                                )}
                                                {isSuccess ? 'Passed' : 'Failed'}
                                            </span>
                                        )}

                                        {!isDelay && !isValidation && (
                                            <span
                                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border tabular-nums flex items-center gap-1 ${
                                                    entry.status === 'pending'
                                                        ? 'text-ember-800 bg-ember-tint border-ember-edge'
                                                        : isError
                                                          ? 'text-white bg-rose-600 border-rose-700 shadow-2xs'
                                                          : 'text-sage-800 bg-sage-tint border-sage-edge'
                                                }`}
                                            >
                                                {isError && <XCircle size={11} />}
                                                {entry.status === 'pending'
                                                    ? 'Running'
                                                    : isError
                                                      ? 'Error'
                                                      : 'Done'}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <button
                                            onClick={() => openLogDetailModal('verbose', entry)}
                                            className="text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold font-sans transition-all border shadow-2xs bg-gold-tint hover:bg-gold/25 text-gold-ink border-gold-edge cursor-pointer"
                                            title="Open Complete Verbose Dossier (Context Sent, Parameters & Response) in Pop-up Window"
                                        >
                                            <FileText size={12} className="text-gold-ink" />
                                            <span>Full Dossier</span>
                                        </button>

                                        {!isDelay && (
                                            <React.Fragment>
                                                <button
                                                    onClick={() => openLogDetailModal('prompt', entry)}
                                                    className={`text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold font-sans transition-all border shadow-2xs cursor-pointer ${
                                                        entry.prompt || entry.systemPrompt
                                                            ? 'bg-sage-tint hover:bg-wash text-sage-900 border-sage-edge hover:border-sage-600'
                                                            : 'bg-mist-100 text-ink-500 border-edge-strong hover:bg-mist-200/80 hover:text-ink-700'
                                                    }`}
                                                    title="View Full Prompt & Context Sent to AI in Pop-up Window"
                                                >
                                                    <ArrowUpRight
                                                        size={12}
                                                        className={
                                                            entry.prompt || entry.systemPrompt
                                                                ? 'text-sage-700'
                                                                : 'text-ink-400'
                                                        }
                                                    />
                                                    <span>Sent Prompt</span>
                                                    {entry.promptTokens !== null &&
                                                        entry.promptTokens !== undefined && (
                                                            <span className="text-xs tabular-nums font-normal opacity-85">
                                                                ({entry.promptTokens.toLocaleString()} tok)
                                                            </span>
                                                        )}
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        openLogDetailModal('thinking', entry)
                                                    }
                                                    className={`text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold font-sans transition-all border shadow-2xs cursor-pointer ${
                                                        entry.reasoningText ||
                                                        (entry.thinkingTokens &&
                                                            entry.thinkingTokens > 0)
                                                            ? 'bg-plum-tint hover:bg-plum-tint-strong text-plum-900 border-plum-edge hover:border-plum-edge'
                                                            : 'bg-mist-100 text-ink-500 border-edge-strong hover:bg-mist-200/80 hover:text-ink-700'
                                                    }`}
                                                    title="View AI Thinking Trace in Pop-up Window"
                                                >
                                                    <Brain
                                                        size={12}
                                                        className={
                                                            entry.reasoningText ||
                                                            (entry.thinkingTokens &&
                                                                entry.thinkingTokens > 0)
                                                                ? 'text-plum-600'
                                                                : 'text-ink-400'
                                                        }
                                                    />
                                                    <span>Thinking</span>
                                                    {entry.thinkingTokens !== null &&
                                                        entry.thinkingTokens !== undefined &&
                                                        entry.thinkingTokens > 0 && (
                                                            <span className="text-xs tabular-nums font-normal opacity-85">
                                                                ({entry.thinkingTokens} tok)
                                                            </span>
                                                        )}
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        openLogDetailModal('response', entry)
                                                    }
                                                    className={`text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold font-sans transition-all border shadow-2xs cursor-pointer ${
                                                        entry.response || entry.responseSnippet
                                                            ? 'bg-azure-tint hover:bg-wash text-azure-900 border-azure-edge hover:border-azure-700'
                                                            : 'bg-mist-100 text-ink-500 border-edge-strong hover:bg-mist-200/80 hover:text-ink-700'
                                                    }`}
                                                    title="View Full AI Response in Pop-up Window"
                                                >
                                                    <MessageSquare
                                                        size={12}
                                                        className={
                                                            entry.response || entry.responseSnippet
                                                                ? 'text-azure-700'
                                                                : 'text-ink-400'
                                                        }
                                                    />
                                                    <span>Response</span>
                                                    {entry.responseTokens !== null &&
                                                        entry.responseTokens !== undefined && (
                                                            <span className="text-xs tabular-nums font-normal opacity-85">
                                                                ({entry.responseTokens} tok)
                                                            </span>
                                                        )}
                                                </button>
                                            </React.Fragment>
                                        )}

                                        <button
                                            onClick={() => {
                                                const text = formatVerboseLogEntry(entry);
                                                copyVerboseLogToClipboard(
                                                    text,
                                                    showToast,
                                                    `Copied verbose log for "${entry.function}"!`
                                                );
                                            }}
                                            className="text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-ink-600 hover:text-ink-900 hover:bg-wash transition-colors font-semibold border border-edge-strong hover:border-ink-400 cursor-pointer"
                                            title="Copy Full Verbose Log (Context Sent, Added Parameters, and Response Received) for Troubleshooting"
                                        >
                                            <Copy size={12} />
                                            <span>Copy Verbose</span>
                                        </button>

                                        <button
                                            onClick={() => {
                                                const text = formatVerboseLogEntry(entry);
                                                const safeName = (entry.function || 'step')
                                                    .toLowerCase()
                                                    .replace(/[^a-z0-9]/g, '_')
                                                    .slice(0, 30);
                                                downloadVerboseLogFile(
                                                    `ellipsis_log_${safeName}_${Date.now()}.txt`,
                                                    text,
                                                    'text/plain;charset=utf-8'
                                                );
                                                if (showToast) {
                                                    showToast(
                                                        `Exported verbose log for "${entry.function}"`,
                                                        'success'
                                                    );
                                                }
                                            }}
                                            className="text-xs p-1.5 rounded-xl text-ink-500 hover:text-ink-900 hover:bg-wash transition-colors border border-edge-strong hover:border-ink-400 cursor-pointer"
                                            title="Download Single Step Verbose Log as .txt"
                                        >
                                            <Download size={13} />
                                        </button>
                                    </div>
                                </div>

                                <LogsEntryBody
                                    entry={entry}
                                    isSuccess={isSuccess}
                                    isDelay={isDelay}
                                    isValidation={isValidation}
                                    isError={isError}
                                    p={p}
                                    openLogDetailModal={openLogDetailModal}
                                />
                            </div>
    );
}
