/**
 * @module views/logs/LogsEntryBody
 * Verbose log entry body: error banners, request parameters, response, and telemetry.
 */

import { AlertOctagon, AlertTriangle, ArrowRight, ArrowUpRight, Brain, CheckCircle2, ChevronDown, Maximize2, MessageSquare } from '@/components/icons';
import { type VerboseLogParameters } from '@/domain/story';
import { LogCacheTokens, LogCost } from './LogCallFigures';
import type { LogsViewEntry, LogsViewProps } from './logsTypes';

type LogsEntryBodyProps = Pick<
    LogsViewProps,
    | 'openLogDetailModal'
> & {
    entry: LogsViewEntry;
    isSuccess: boolean;
    isDelay: boolean;
    isValidation: boolean;
    isError: boolean;
    p: VerboseLogParameters;
};

export function LogsEntryBody({
    entry,
    isSuccess,
    isDelay,
    isValidation,
    isError,
    p,
    openLogDetailModal,
}: LogsEntryBodyProps) {
    return (
                                <div className="p-4 sm:p-5 space-y-3 text-xs tabular-nums leading-relaxed">
                                    {isError && (
                                        <div className="bg-blush-tint border-2 border-blush-edge rounded-xl p-3.5 sm:p-4 text-xs font-sans space-y-2.5 text-blush-950 shadow-2xs">
                                            <div className="flex items-center gap-1.5 font-bold text-blush-800 text-xs">
                                                <AlertOctagon
                                                    size={14}
                                                    className="text-blush-600 shrink-0"
                                                />
                                                <span>Error</span>
                                            </div>
                                            <div className="font-mono text-xs whitespace-pre-wrap leading-relaxed bg-white/85 dark:bg-black/40 p-3 rounded-lg border border-blush-edge text-blush-900">
                                                {entry.validationSummary || entry.error || entry.prompt}
                                            </div>
                                            {entry.actionTaken && (
                                                <div className="flex items-start gap-2 text-xs text-ember-950 bg-ember-tint border border-ember-edge p-2.5 rounded-lg font-sans font-medium">
                                                    <ArrowRight
                                                        size={14}
                                                        className="text-ember-700 shrink-0 mt-0.5"
                                                    />
                                                    <div>
                                                        <span className="font-bold text-ember-900 text-xs mr-1">
                                                            Next
                                                        </span>
                                                        {entry.actionTaken}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {isValidation && isSuccess && (
                                        <div className="border border-sage-edge rounded-xl p-3.5 text-xs font-sans text-sage-900 space-y-1.5 shadow-2xs">
                                            <div className="flex items-center gap-1.5 font-bold text-sage-800 text-xs">
                                                <CheckCircle2
                                                    size={13}
                                                    className="text-sage-600 shrink-0"
                                                />
                                                <span>Passed</span>
                                            </div>
                                            <div className="font-sans text-sage-900 text-xs">
                                                {entry.validationSummary || entry.prompt}
                                            </div>
                                            {entry.actionTaken && (
                                                <div className="text-xs tabular-nums text-sage-700 pt-0.5 flex items-center gap-1">
                                                    <ArrowRight
                                                        size={11}
                                                        className="text-sage-600 shrink-0"
                                                    />
                                                    <span>
                                                        <strong>Next Action:</strong> {entry.actionTaken}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isError && !isValidation && entry.validationSummary && (
                                        <div
                                            className={`p-3 rounded-xl border text-xs font-sans ${
                                                isDelay
                                                    ? 'bg-azure-tint border-azure-edge text-azure-900'
                                                    : 'bg-inset border-edge-strong text-ink-800'
                                            }`}
                                        >
                                            <span className="font-bold text-xs opacity-75 mr-2">
                                                Result
                                            </span>
                                            {entry.validationSummary}
                                        </div>
                                    )}

                                    {entry.errors && entry.errors.length > 0 && (
                                        <div className="bg-ember-tint border border-ember-edge rounded-xl p-3 text-xs font-sans text-ember-950 space-y-1">
                                            <div className="font-bold flex items-center gap-1 text-xs text-ember-900 tabular-nums">
                                                <AlertTriangle size={13} className="text-ember-700" />
                                                <span>
                                                    Retry History ({entry.errors.length} retry backoff
                                                    event{entry.errors.length > 1 ? 's' : ''}):
                                                </span>
                                            </div>
                                            {entry.errors.map((errItem, eIdx) => {
                                                const normalizedErr =
                                                    typeof errItem === 'string'
                                                        ? { error: errItem }
                                                        : errItem;
                                                return (
                                                    <div
                                                        key={eIdx}
                                                        className="tabular-nums text-xs pl-4 text-ember-800"
                                                    >
                                                        • Attempt #{normalizedErr.attempt || eIdx + 1}{' '}
                                                        [{normalizedErr.timestamp || 'retry'}]:{' '}
                                                        {normalizedErr.error}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {entry.modelUsed && (
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-600 bg-inset p-3 rounded-xl border border-edge-strong font-sans">
                                            <div>
                                                Model:{' '}
                                                <span className="text-ink-900 font-bold tabular-nums">
                                                    {entry.modelUsed}
                                                </span>
                                            </div>
                                            {entry.modelRole && (
                                                <div>
                                                    Role:{' '}
                                                    <span className="inline-block first-letter:uppercase text-gold-ink font-bold">
                                                        {entry.modelRole}
                                                    </span>
                                                </div>
                                            )}
                                            {entry.modelSize && (
                                                <div>
                                                    Size target:{' '}
                                                    <span className="inline-block first-letter:uppercase text-gold-ink font-bold">
                                                        {entry.modelSize}
                                                    </span>
                                                </div>
                                            )}
                                            {entry.provider && (
                                                <div>
                                                    Provider:{' '}
                                                    <span className="inline-block first-letter:uppercase text-ink-800 font-bold">
                                                        {entry.provider}
                                                    </span>
                                                </div>
                                            )}
                                            {entry.stepTier && (
                                                <div>
                                                    Tier:{' '}
                                                    <span className="text-gold-ink font-bold tabular-nums">
                                                        {entry.stepTier}
                                                    </span>
                                                </div>
                                            )}
                                            {entry.stepId && (
                                                <div>
                                                    Step:{' '}
                                                    <span className="text-ink-900 font-bold tabular-nums">
                                                        #{entry.stepId}
                                                        {entry.stepTitle ? ` (${entry.stepTitle})` : ''}
                                                    </span>
                                                </div>
                                            )}
                                            {Boolean(p.maxTokens) && (
                                                <div>
                                                    Max output:{' '}
                                                    <span className="tabular-nums font-bold text-ink-800">
                                                        {p.maxTokens?.toLocaleString()} tok
                                                    </span>
                                                </div>
                                            )}
                                            {p.temperature !== undefined && (
                                                <div>
                                                    Temp:{' '}
                                                    <span className="tabular-nums font-bold text-ink-800">
                                                        {p.temperature}
                                                    </span>
                                                </div>
                                            )}
                                            {p.timeoutSeconds !== undefined &&
                                                p.timeoutSeconds > 0 && (
                                                    <div>
                                                        Timeout:{' '}
                                                        <span className="tabular-nums font-bold text-ink-800">
                                                            {p.timeoutSeconds}s
                                                        </span>
                                                    </div>
                                                )}
                                            {p.thinking && p.thinking.enabled && (
                                                <div className="text-plum-900 font-medium">
                                                    Thinking:{' '}
                                                    <span className="tabular-nums font-bold text-plum-800">
                                                        {p.thinking.budget} tok ({p.thinking.effort})
                                                    </span>
                                                </div>
                                            )}
                                            {entry.promptTokens !== null &&
                                                entry.promptTokens !== undefined && (
                                                    <div className="flex items-center gap-1 text-sage-900 font-bold">
                                                        <ArrowUpRight
                                                            size={12}
                                                            className="text-sage-700"
                                                        />
                                                        Sent tokens:{' '}
                                                        <span className="tabular-nums text-sage-800">
                                                            {entry.promptTokens.toLocaleString()}
                                                        </span>
                                                    </div>
                                                )}
                                            <LogCacheTokens entry={entry} />
                                            {entry.thinkingTokens !== null &&
                                            entry.thinkingTokens !== undefined ? (
                                                <div className="flex items-center gap-1 text-plum-900 font-bold">
                                                    <Brain size={12} className="text-plum-600" />
                                                    Thinking tokens:{' '}
                                                    <span className="tabular-nums text-plum-800">
                                                        {entry.thinkingTokens.toLocaleString()}
                                                    </span>
                                                </div>
                                            ) : entry.reasoningTokensUsed !== null &&
                                              entry.reasoningTokensUsed !== undefined ? (
                                                <div className="flex items-center gap-1 text-plum-900 font-bold">
                                                    <Brain size={12} className="text-plum-600" />
                                                    Thinking tokens:{' '}
                                                    <span className="tabular-nums text-plum-800">
                                                        {entry.reasoningTokensUsed.toLocaleString()}
                                                    </span>
                                                </div>
                                            ) : null}
                                            {entry.responseTokens !== null &&
                                                entry.responseTokens !== undefined && (
                                                    <div className="flex items-center gap-1 text-azure-900 font-bold">
                                                        <MessageSquare
                                                            size={12}
                                                            className="text-azure-700"
                                                        />
                                                        Response tokens:{' '}
                                                        <span className="tabular-nums text-azure-800">
                                                            {entry.responseTokens.toLocaleString()}
                                                        </span>
                                                    </div>
                                                )}
                                            {((entry.promptTokens !== null &&
                                                entry.promptTokens !== undefined) ||
                                                (entry.tokensUsed !== null &&
                                                    entry.tokensUsed !== undefined)) && (
                                                <div className="flex items-center gap-1 text-ink-700 font-bold sm:ml-auto">
                                                    <span className="text-ink-500 font-normal">
                                                        Total:
                                                    </span>{' '}
                                                    <span className="tabular-nums text-ink-900 font-bold">
                                                        {(
                                                            entry.tokensUsed ??
                                                            (entry.promptTokens || 0) +
                                                                (entry.thinkingTokens ||
                                                                    entry.reasoningTokensUsed ||
                                                                    0) +
                                                                (entry.responseTokens || 0)
                                                        ).toLocaleString()}{' '}
                                                        tok
                                                    </span>
                                                    <LogCost entry={entry} />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {(entry.response || entry.responseSnippet) && (
                                        <div>
                                            <div className="text-xs text-ink-400 font-bold mb-1 flex items-center justify-between">
                                                <div className="flex items-center gap-1">
                                                    <CheckCircle2
                                                        size={11}
                                                        className="text-sage-600"
                                                    />{' '}
                                                    Response
                                                </div>
                                                <button
                                                    type="button"
                                                    aria-label="Open the response in a window"
                                                    onClick={() =>
                                                        openLogDetailModal('response', entry)
                                                    }
                                                    className="text-xs text-azure-700 hover:text-azure-900 flex items-center gap-1 font-sans font-bold hover:underline cursor-pointer"
                                                >
                                                    Open <Maximize2 size={11} />
                                                </button>
                                            </div>
                                            <div className="font-mono text-ink-800 text-xs bg-inset p-3 rounded-xl border border-edge-strong whitespace-pre-wrap break-words max-h-36 overflow-y-auto custom-scrollbar">
                                                {entry.responseSnippet || entry.response}
                                            </div>
                                        </div>
                                    )}

                                    {entry.reasoningText && (
                                        <div>
                                            <div className="text-xs text-ink-400 font-bold mb-1 flex items-center justify-between">
                                                <div className="flex items-center gap-1">
                                                    <Brain size={11} className="text-gold-ink" />{' '}
                                                    Thinking
                                                </div>
                                                <button
                                                    type="button"
                                                    aria-label="Open the thinking in a window"
                                                    onClick={() =>
                                                        openLogDetailModal('thinking', entry)
                                                    }
                                                    className="text-xs text-plum-700 hover:text-plum-900 flex items-center gap-1 font-sans font-bold hover:underline cursor-pointer"
                                                >
                                                    Open <Maximize2 size={11} />
                                                </button>
                                            </div>
                                            <details className="group bg-inset p-3 rounded-xl border border-edge-strong">
                                                <summary className="text-xs text-ink-600 cursor-pointer select-none outline-none group-open:mb-2 hover:text-ink-900 transition-colors flex items-center gap-1 justify-between font-sans">
                                                    <span>
                                                        Click to expand inline thoughts (
                                                        {entry.reasoningText.split(/\s+/).length}{' '}
                                                        words)
                                                    </span>
                                                    <ChevronDown
                                                        size={14}
                                                        className="transform transition-transform group-open:rotate-180 text-ink-400"
                                                    />
                                                </summary>
                                                <div className="font-mono text-ink-700 text-xs whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar border-t border-edge-strong pt-2 leading-relaxed">
                                                    {entry.reasoningText}
                                                </div>
                                            </details>
                                        </div>
                                    )}

                                    {!isDelay && (entry.prompt || entry.systemPrompt) && (
                                        <div className="space-y-2 pt-1 border-t border-edge-strong">
                                            <div className="flex items-center justify-between">
                                                <div className="text-xs text-ink-400 font-bold flex items-center gap-1">
                                                    <ArrowUpRight
                                                        size={11}
                                                        className="text-sage-600"
                                                    />{' '}
                                                    Sent prompt
                                                    {entry.promptTokens !== null &&
                                                        entry.promptTokens !== undefined && (
                                                            <span className="text-sage-800 font-bold ml-1">
                                                                ({entry.promptTokens.toLocaleString()}{' '}
                                                                tok)
                                                            </span>
                                                        )}
                                                </div>
                                                <button
                                                    type="button"
                                                    aria-label="Open the prompt in a window"
                                                    onClick={() =>
                                                        openLogDetailModal('prompt', entry)
                                                    }
                                                    className="text-xs text-sage-700 hover:text-sage-900 flex items-center gap-1 font-sans font-bold hover:underline cursor-pointer"
                                                >
                                                    Open <Maximize2 size={11} />
                                                </button>
                                            </div>
                                            {entry.finalSystemPrompt &&
                                                entry.finalSystemPrompt !== entry.systemPrompt && (
                                                    <div>
                                                        <div className="text-xs text-ink-400 font-bold mb-1">
                                                            System prompt as sent
                                                        </div>
                                                        <div className="font-mono text-ink-700 whitespace-pre-wrap max-h-28 overflow-y-auto bg-inset p-3 rounded-xl border border-edge-strong custom-scrollbar text-xs leading-relaxed">
                                                            {entry.finalSystemPrompt}
                                                        </div>
                                                    </div>
                                                )}
                                            {entry.systemPrompt &&
                                                (!entry.finalSystemPrompt ||
                                                    entry.finalSystemPrompt ===
                                                        entry.systemPrompt) && (
                                                    <div>
                                                        <div className="text-xs text-ink-400 font-bold mb-1">
                                                            System prompt
                                                        </div>
                                                        <div className="font-mono text-ink-700 whitespace-pre-wrap max-h-28 overflow-y-auto bg-inset p-3 rounded-xl border border-edge-strong custom-scrollbar text-xs leading-relaxed">
                                                            {entry.systemPrompt}
                                                        </div>
                                                    </div>
                                                )}
                                            {entry.prompt && (
                                                <div>
                                                    <div className="text-xs text-ink-400 font-bold mb-1">
                                                        User prompt
                                                    </div>
                                                    <div className="font-mono text-ink-800 whitespace-pre-wrap max-h-40 overflow-y-auto bg-inset p-3 rounded-xl border border-edge-strong text-xs custom-scrollbar leading-relaxed">
                                                        {entry.prompt}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
    );
}
