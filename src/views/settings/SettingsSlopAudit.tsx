/**
 * @module views/settings/SettingsSlopAudit
 * The slop audit: whether it runs, em dashes, the author's own words, and the lists and patterns
 * the app comes with, folded until they are opened or searched.
 */

import { useRef, useState } from 'react';
import { ChevronDown, ChoiceBar, Search, SettingGroup, SettingRow, Switch } from '@/components';
import {
    DEFAULT_SLOP_CONFIG,
    buildEffectiveSlopData,
    ownSlopList,
    slopListGroups,
    type SlopListGroup
} from '@/domain/slop';
import type { SlopConfig, SlopSeverity } from '@/types';
import { SlopListRow, SlopSeverityBar, SlopWords, type SlopListEdits } from './SettingsSlopList';
import type { SettingsPipelineTabProps } from './settingsTypes';

const AUDIT = 'Slop audit';
const DASHES = 'Em dashes';

type DashMode = 'off' | 'density' | 'strict';
const DASH_CHOICES: ReadonlyArray<{ value: DashMode; label: string }> = [
    { value: 'off', label: 'Any number' },
    { value: 'density', label: 'A few' },
    { value: 'strict', label: 'None' }
];
const DASH_SEVERITY: Record<DashMode, SlopSeverity> = { off: 'off', density: 'flag', strict: 'hard' };

const BUTTON =
    'min-h-11 md:min-h-[2.25rem] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer';
const PLAIN = `${BUTTON} bg-surface hover:bg-lift border border-edge-strong text-ink-800`;

interface GroupRowProps {
    group: SlopListGroup;
    edits: SlopListEdits;
    isFound: boolean;
}

function GroupRow({ group, edits, isFound }: GroupRowProps) {
    const [isOpened, setIsOpened] = useState(false);
    const isOpen = isOpened || isFound;
    return (
        <div>
            <button
                type="button"
                onClick={() => setIsOpened(!isOpen)}
                aria-expanded={isOpen}
                className="w-full min-h-[3.25rem] flex items-center gap-2 text-left text-sm font-semibold text-ink-900 cursor-pointer"
            >
                <span className="flex-1">
                    {group.title}
                    <span className="ml-2 font-normal tabular-nums text-ink-500">{group.lists.length}</span>
                </span>
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>
            {isOpen && (
                <div className="pb-3 divide-y divide-edge">
                    {group.lists.map((list) => (
                        <SlopListRow key={list.id} list={list} edits={edits} isFound={isFound} />
                    ))}
                </div>
            )}
        </div>
    );
}

type SettingsSlopAuditProps = SlopListEdits &
    Pick<
        SettingsPipelineTabProps,
        | 'slopConfig'
        | 'setSlopConfig'
        | 'bannedPhrases'
        | 'handleImportSlopJson'
        | 'handleExportSlopJson'
        | 'handleResetSlopConfig'
        | 'requestConfirm'
    >;

export function SettingsSlopAudit(props: SettingsSlopAuditProps) {
    const { slopConfig, setSlopConfig, requestConfirm } = props;
    const [search, setSearch] = useState('');
    const file = useRef<HTMLInputElement>(null);
    const data = buildEffectiveSlopData(slopConfig, props.bannedPhrases);
    const ownWords = ownSlopList(data);
    const packName = slopConfig?.importedPackMeta?.name;
    const dashMode: DashMode = slopConfig?.emDashMode || 'density';
    const change = (part: Partial<SlopConfig>) =>
        setSlopConfig((prev) => ({ ...(prev || DEFAULT_SLOP_CONFIG), ...part }));

    return (
        <SettingGroup title={AUDIT} testId="slop-settings-manager">
            <SettingRow
                title="Look for wording that AI models overuse"
                help="Auto-fix rewrites every find. Flag rewrites only what piles up: two in a paragraph, three in a scene, or one in its last two sentences."
            >
                <Switch
                    checked={slopConfig?.enableSlopAudit !== false}
                    onChange={(isOn) => change({ enableSlopAudit: isOn })}
                    name={AUDIT}
                />
            </SettingRow>
            <SettingRow
                title={DASHES}
                below={
                    dashMode === 'density' && (
                        <label className="flex items-center gap-2 text-xs text-ink-700">
                            Up to
                            <input
                                type="number"
                                min={1}
                                max={25}
                                value={slopConfig?.emDashMaxPer1k ?? 3}
                                onChange={(e) =>
                                    change({
                                        emDashMaxPer1k: Math.max(
                                            1,
                                            Math.min(25, parseInt(e.target.value, 10) || 3)
                                        )
                                    })
                                }
                                className="w-14 min-h-11 md:min-h-[2.25rem] bg-surface border border-edge-strong rounded-lg text-center text-xs tabular-nums text-ink-900"
                            />
                            per 1,000 words
                        </label>
                    )
                }
            >
                <ChoiceBar
                    size="sm"
                    name={DASHES}
                    value={dashMode}
                    options={DASH_CHOICES}
                    onChange={(mode) =>
                        change({
                            emDashMode: mode,
                            categorySeverities: {
                                ...slopConfig?.categorySeverities,
                                em_dash: DASH_SEVERITY[mode]
                            }
                        })
                    }
                />
            </SettingRow>
            {ownWords && (
                <SettingRow title={ownWords.title} below={<SlopWords list={ownWords} edits={props} />}>
                    <SlopSeverityBar list={ownWords} edits={props} />
                </SettingRow>
            )}
            <div>
                <label className="py-3 flex items-center gap-2.5 text-ink-500 border-b border-edge">
                    <Search size={14} aria-hidden="true" className="shrink-0" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Find a word"
                        aria-label="Find a word in the lists"
                        className="flex-1 min-w-0 min-h-11 md:min-h-[2.25rem] bg-transparent text-sm text-ink-900 outline-none"
                    />
                </label>
                <div className="divide-y divide-edge">
                    {slopListGroups(data, search).map((group) => (
                        <GroupRow
                            key={group.id}
                            group={group}
                            edits={props}
                            isFound={Boolean(search.trim())}
                        />
                    ))}
                </div>
            </div>
            <div className="py-3 flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() =>
                        requestConfirm({
                            title: 'Restore the lists the app comes with?',
                            message:
                                'Your own words, the choice made for each list and any imported lists are lost.',
                            confirmLabel: 'Restore',
                            danger: true,
                            onConfirm: props.handleResetSlopConfig
                        })
                    }
                    className={`${BUTTON} text-blush-700 hover:bg-blush-tint -ml-3 mr-auto`}
                >
                    Restore the lists
                </button>
                {typeof packName === 'string' && <span className="text-xs text-ink-500">{packName}</span>}
                <button type="button" onClick={() => file.current?.click()} className={PLAIN}>
                    Import
                </button>
                <button type="button" onClick={props.handleExportSlopJson} className={PLAIN}>
                    Export
                </button>
                <input
                    ref={file}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    data-testid="slop-import-input"
                    onChange={(e) => {
                        const picked = e.target.files?.[0];
                        if (picked) void props.handleImportSlopJson(picked);
                        e.target.value = '';
                    }}
                />
            </div>
        </SettingGroup>
    );
}
