/**
 * @module views/structure/StructureActSection
 * Active act content panel: act header with title editing and expand-all, wrapping the nested sequence list.
 */

import type React from 'react';
import { ActArchitecturePanel, ChevronDown, ChevronUp, EditButton } from '@/components';
import { parseMarkdown } from '@/utils';
import type { StructureActItem, StructureSequenceItem, StructureViewProps } from './structureViewTypes';

type StructureActSectionProps = Pick<
    StructureViewProps,
    | 'setStory'
    | 'toggleAllSequencesInAct'
    | 'openEditModal'
> & {
    act: StructureActItem;
    idx: number;
    actNum: number;
    actDesc: string;
    actSequences: Array<StructureSequenceItem & { origIdx: number }>;
    displayActs: StructureActItem[];
    isAllExpanded: boolean;
    children: React.ReactNode;
};

export function StructureActSection({
    setStory,
    toggleAllSequencesInAct,
    openEditModal,
    act,
    idx,
    actNum,
    actDesc,
    actSequences,
    displayActs,
    isAllExpanded,
    children,
}: StructureActSectionProps) {
    const patchAct = (patch: Partial<StructureActItem>) =>
        setStory((prev) => {
            const newActs = [...(prev.acts || displayActs)];
            newActs[idx] = { ...(newActs[idx] || {}), ...patch };
            return { ...prev, acts: newActs };
        });

    return (
                            <div
                                key={idx}
                                className="bg-surface rounded-2xl border border-edge shadow-sm overflow-hidden animate-fade-in space-y-0"
                            >
                                <div className="p-6 sm:p-7 border-b border-edge bg-inset">
                                    <div className="min-w-0">
                                            <h3 className="text-2xl font-bold font-serif text-ink-900 flex items-start gap-2 text-wrap">
                                                <span className="min-w-0 break-words">
                                                    {act.title}
                                                </span>
                                                <EditButton
                                                    title={`Act ${actNum} Title`}
                                                    value={act.title || ''}
                                                    onSave={() =>
                                                        openEditModal(
                                                            `Act ${actNum} Title`,
                                                            act.title || '',
                                                            (val) => patchAct({ title: val })
                                                        )
                                                    }
                                                />
                                            </h3>
                                            <div className="text-base text-ink-800 text-wrap break-words mt-3 flex items-start gap-3 leading-relaxed">
                                                <div
                                                    className="prose dark:prose-invert max-w-none flex-1 min-w-0 text-[0.9375rem] sm:text-base text-ink-800 font-serif leading-relaxed break-words"
                                                    dangerouslySetInnerHTML={{
                                                        __html: parseMarkdown(actDesc)
                                                    }}
                                                />
                                                <EditButton
                                                    title={`Act ${actNum} Description`}
                                                    value={actDesc}
                                                    onSave={() =>
                                                        openEditModal(
                                                            `Act ${actNum} Description`,
                                                            actDesc,
                                                            (val) =>
                                                                patchAct({
                                                                    description: val,
                                                                    act_mandate: val
                                                                })
                                                        )
                                                    }
                                                />
                                            </div>
                                            <ActArchitecturePanel
                                                act={act}
                                                actNum={actNum}
                                                onUpdateAct={patchAct}
                                                openEditModal={openEditModal}
                                            />
                                    </div>

                                    {/* Single Toggle Button beneath Act description & above Sequence list */}
                                    {actSequences.length > 0 && (
                                        <div className="mt-4 pt-3.5 border-t border-edge-soft flex items-center justify-between gap-2 flex-wrap">
                                            <span className="text-xs text-ink-500 tabular-nums font-medium">
                                                {actSequences.length}{' '}
                                                {actSequences.length === 1
                                                    ? 'Sequence'
                                                    : 'Sequences'}{' '}
                                                in Act {actNum}
                                            </span>
                                            <button
                                                type="button"
                                                aria-label={
                                                    isAllExpanded
                                                        ? `Collapse all sequences in Act ${actNum}`
                                                        : `Expand all sequences in Act ${actNum}`
                                                }
                                                aria-expanded={isAllExpanded}
                                                onClick={() =>
                                                    toggleAllSequencesInAct(
                                                        idx,
                                                        !isAllExpanded,
                                                        actSequences.map((s) => s.origIdx)
                                                    )
                                                }
                                                className="text-xs text-ink-700 hover:text-ink-900 font-semibold px-3 py-1.5 rounded-xl bg-surface border border-edge-strong hover:bg-lift transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                                            >
                                                {isAllExpanded ? (
                                                    <ChevronUp size={14} />
                                                ) : (
                                                    <ChevronDown size={14} />
                                                )}
                                                <span>
                                                    {isAllExpanded ? 'Collapse All' : 'Expand All'}
                                                </span>
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {children}
                            </div>
    );
}
