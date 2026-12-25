/**
 * @module components/plan/PlanList
 * One part of a plan that holds several entries, such as setups or relationships. Each entry has
 * one pencil, which opens a form; the plus adds one.
 */

import type { PlanEntry } from '@/domain/story';
import { Plus } from '@/components/icons';
import { EditButton } from '../common/EditButton';
import { PLAN_TEXT, PLAN_TOUCH } from './PlanField';

export interface PlanListProps {
    label: string;
    /** One entry, as its form is titled. */
    noun: string;
    entries: PlanEntry[];
    onEdit: (index: number) => void;
    onAdd: () => void;
}

export function PlanList({ label, noun, entries, onEdit, onAdd }: PlanListProps) {
    return (
        <div className="min-w-0 md:col-span-2">
            <div className="flex items-center gap-2">
                <h4 className="min-w-0 flex-1 break-words text-xs font-semibold text-ink-500">{label}</h4>
                <button
                    type="button"
                    title={`Add ${noun}`}
                    aria-label={`Add ${noun}`}
                    onClick={onAdd}
                    className={`w-5 h-5 flex items-center justify-center rounded transition-colors cursor-pointer text-ink-400 hover:text-ember-800 hover:bg-ember-tint-strong ${PLAN_TOUCH}`}
                >
                    <Plus size={13} />
                </button>
            </div>
            <div className="mt-1">
                <PlanEntries noun={noun} entries={entries} onEdit={onEdit} />
            </div>
        </div>
    );
}

export type PlanEntriesProps = Pick<PlanListProps, 'noun' | 'entries' | 'onEdit'>;

export function PlanEntries({ noun, entries, onEdit }: PlanEntriesProps) {
    return (
        <ul className="divide-y divide-edge-soft">
            {entries.map((entry, index) => (
                <li key={index} className="flex items-start gap-2 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                        {entry.heading && (
                            <p className="text-sm font-semibold text-ink-900 break-words">{entry.heading}</p>
                        )}
                        {entry.text && <p className={PLAN_TEXT}>{entry.text}</p>}
                        {entry.notes.map((note) => (
                            <p
                                key={note.label}
                                className="mt-0.5 text-xs text-ink-600 leading-relaxed break-words"
                            >
                                <span className="text-ink-500">{note.label}:</span> {note.text}
                            </p>
                        ))}
                    </div>
                    <EditButton
                        title={noun}
                        about={entry.heading || entry.text}
                        onSave={() => onEdit(index)}
                        className={PLAN_TOUCH}
                    />
                </li>
            ))}
        </ul>
    );
}
