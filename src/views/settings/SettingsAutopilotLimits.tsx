/**
 * @module views/settings/SettingsAutopilotLimits
 * Autopilot's own brakes, shown in the Pipeline tab: where it pauses, how many tokens or dollars
 * one run may use, and what the account has left. Reads and writes the feature options and
 * settings stores directly, so it needs no props from the shell.
 */

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { RefreshCw } from '@/components';
import { formatUsd } from '@/domain/story';
import {
    AUTOPILOT_PAUSE_CHOICES,
    cleanSpendCap,
    cleanTokenCapK,
    isAutopilotPauseAt
} from '@/domain/autopilot/limits';
import {
    fetchProviderBalance,
    formatBalanceItem,
    getUsageMeter,
    subscribeUsageMeter,
    type ProviderBalance,
    type UsageMeter
} from '@/services/llm';
import { useFeatureOptionsStore, useSettingsStore } from '@/stores';
import { PROVIDER_NAMES, type ProviderId } from '@/types';

const calls = (n: number): string => `${n.toLocaleString()} ${n === 1 ? 'call' : 'calls'}`;

/** "This run so far: 1,200 tokens in 3 calls, about $0.04 + 1 call without a price" */
function describeMeter(meter: UsageMeter): string {
    const money = [
        meter.usd > 0 && `about ${formatUsd(meter.usd)}`,
        meter.unpricedCalls > 0 && `${calls(meter.unpricedCalls)} without a price`
    ].filter(Boolean);
    const used = `${meter.tokens.toLocaleString()} tokens in ${calls(meter.calls)}`;
    return `${meter.isOpen ? 'This run so far' : 'Last run'}: ${[used, money.join(' + ')].filter(Boolean).join(', ')}`;
}

export const SettingsAutopilotLimits: React.FC = () => {
    const options = useFeatureOptionsStore((s) => s.options);
    const setOption = useFeatureOptionsStore((s) => s.setOption);
    const openRouterKey = useSettingsStore((s) => s.openRouterKey);
    const nanoGptKey = useSettingsStore((s) => s.nanoGptKey);
    const meter = useSyncExternalStore(subscribeUsageMeter, getUsageMeter, getUsageMeter);

    const [balances, setBalances] = useState<ProviderBalance[]>([]);
    const [reading, setReading] = useState(false);
    const hasBilledKey = Boolean(openRouterKey?.trim() || nanoGptKey?.trim());

    const readBalances = useCallback(
        async (fresh: boolean): Promise<void> => {
            setReading(true);
            try {
                const found = await Promise.all([
                    fetchProviderBalance('openrouter', openRouterKey || '', { fresh }),
                    fetchProviderBalance('nanogpt', nanoGptKey || '', { fresh })
                ]);
                setBalances(found.filter((b): b is ProviderBalance => Boolean(b)));
            } finally {
                setReading(false);
            }
        },
        [openRouterKey, nanoGptKey]
    );

    useEffect(() => {
        if (hasBilledKey) void readBalances(false);
        else setBalances([]);
    }, [hasBilledKey, readBalances]);

    const field =
        'w-28 px-2.5 py-1.5 rounded-lg border border-edge-strong bg-surface text-xs text-ink-900 font-mono outline-none focus:ring-1 focus:ring-gold-edge';

    return (
        <div className="p-4 bg-inset border border-edge-strong rounded-xl space-y-4" data-testid="autopilot-limits">
            <div className="space-y-0.5">
                <span className="text-xs font-bold text-ink-900 uppercase tracking-wider font-mono">
                    Autopilot Limits
                </span>
                <p className="text-xs text-ink-500">
                    Caps are checked between steps, so a run can go past one by up to a step.
                </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs text-ink-700">
                    <span className="block font-bold">Pause</span>
                    <select
                        value={options.autopilotPauseAt}
                        onChange={(e) => {
                            if (isAutopilotPauseAt(e.target.value)) setOption('autopilotPauseAt', e.target.value);
                        }}
                        aria-label="Where Autopilot pauses"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-edge-strong bg-surface text-xs text-ink-900 outline-none"
                    >
                        {AUTOPILOT_PAUSE_CHOICES.map((choice) => (
                            <option key={choice.value} value={choice.value}>
                                {choice.label}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="space-y-1 text-xs text-ink-700">
                    <span className="block font-bold">Token cap per run (thousands)</span>
                    <input
                        type="number"
                        min={0}
                        step={50}
                        value={options.autopilotTokenCap || ''}
                        placeholder="No cap"
                        onChange={(e) => setOption('autopilotTokenCap', cleanTokenCapK(e.target.value))}
                        aria-label="Token cap per run, in thousands"
                        className={field}
                    />
                </label>
                <label className="space-y-1 text-xs text-ink-700">
                    <span className="block font-bold">Spend cap per run (US dollars)</span>
                    <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={options.autopilotSpendCap || ''}
                        placeholder="No cap"
                        onChange={(e) => setOption('autopilotSpendCap', cleanSpendCap(e.target.value))}
                        aria-label="Spend cap per run, in US dollars"
                        className={field}
                    />
                </label>
            </div>

            {(meter.calls > 0 || hasBilledKey) && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ink-700">
                    {meter.calls > 0 && <span className="font-mono">{describeMeter(meter)}</span>}
                    {hasBilledKey && (
                        <button
                            type="button"
                            onClick={() => void readBalances(true)}
                            disabled={reading}
                            className="px-2.5 py-1 rounded-lg border border-edge-strong text-ink-700 hover:bg-wash flex items-center gap-1.5 self-start sm:self-auto cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw size={12} className={reading ? 'animate-spin' : ''} />
                            Refresh Balance
                        </button>
                    )}
                </div>
            )}
            {balances.length > 0 && (
                <ul className="text-xs text-ink-700 space-y-1" aria-label="Account balances">
                    {balances.map((balance) => (
                        <li key={balance.provider}>
                            <span className="font-bold">{PROVIDER_NAMES[balance.provider as ProviderId] || balance.provider}:</span>{' '}
                            {balance.items.map((item) => `${item.label} ${formatBalanceItem(item)}`).join(' · ')}
                        </li>
                    ))}
                </ul>
            )}
            {hasBilledKey && !reading && balances.length === 0 && (
                <p className="text-xs text-ink-500 italic">The account balance could not be read just now.</p>
            )}
        </div>
    );
};
