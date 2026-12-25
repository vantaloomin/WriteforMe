/**
 * @module components/plan/OutlinePlan
 * The rest of an act's or a sequence's plan, folded to one row that names what is in it. What is
 * listed, and how each part is edited, comes from `ACT_PLAN` and `SEQUENCE_PLAN` in the domain.
 */

import { ChevronDown } from '@/components/icons';
import {
    plannedParts,
    type PlanFormField,
    type PlanListPart,
    type PlanNames,
    type PlanPart
} from '@/domain/story';
import { PLAN_GRID, PlanField, type OpenTextEditor } from './PlanField';
import { PlanList } from './PlanList';

/** Asks before something is deleted. */
export type AskFirst = (question: {
    title: string;
    message: string;
    confirmLabel?: string;
    danger?: boolean;
    onConfirm?: () => void;
}) => unknown;

/** Opens the small form dialog. */
export type OpenPlanForm = (form: {
    title: string;
    submitLabel?: string;
    removeLabel?: string;
    onRemove?: () => void;
    fields: PlanFormField[];
    onSubmit: (values: Record<string, string>) => void;
}) => unknown;

export interface OutlinePlanProps<P> {
    parts: ReadonlyArray<PlanPart<P>>;
    plan: P;
    /** Whose plan it is, for the title of the text editor: "Act 1", "Sequence 3". */
    about: string;
    names: PlanNames;
    /** Is handed the stored plan, which may have changed since a form was opened. */
    onChange: (change: (plan: P) => Partial<P>) => void;
    openEditModal: OpenTextEditor;
    openForm: OpenPlanForm;
    askFirst: AskFirst;
}

const trimmed = (values: Record<string, string>): Record<string, string> =>
    Object.fromEntries(Object.entries(values).map(([key, value]) => [key, (value || '').trim()]));

export function OutlinePlan<P>(props: OutlinePlanProps<P>) {
    const { parts, plan, about, names, onChange, openEditModal, openForm, askFirst } = props;
    // A part that was emptied stays, so it can be filled again.
    if (parts.every((part) => part.read(plan, names) === undefined)) return null;

    const askToDelete = (part: PlanListPart<P>, index: number) => {
        const entry = part.read(plan, names)?.[index];
        askFirst({
            title: `Delete this ${part.noun}?`,
            message: `“${entry?.heading || entry?.text || ''}” goes from the plan of ${about}.`,
            confirmLabel: 'Delete',
            danger: true,
            onConfirm: () => onChange((latest) => part.remove(latest, index))
        });
    };
    const openEntry = (part: PlanListPart<P>, index?: number) =>
        openForm({
            title: `${index === undefined ? 'Add' : 'Edit'} ${part.noun}`,
            submitLabel: index === undefined ? 'Add' : 'Save',
            fields: part.fields(plan, names, index),
            onSubmit: (values) => onChange((latest) => part.change(latest, trimmed(values), index)),
            ...(index === undefined
                ? {}
                : { removeLabel: 'Delete', onRemove: () => askToDelete(part, index) })
        });

    return (
        <details className="group/plan">
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-11 flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
                <span className="shrink-0 text-sm font-semibold text-ink-900">Details</span>
                <span className="flex-1 min-w-0 truncate text-xs text-ink-500 group-open/plan:invisible">
                    {plannedParts(parts, plan, names)}
                </span>
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-ink-400 transition-transform group-open/plan:rotate-180"
                />
            </summary>
            <div className={`${PLAN_GRID} pt-2 pb-4`}>
                {parts.map((part) => {
                    if (part.kind === 'text') {
                        const text = part.read(plan);
                        return (
                            <PlanField
                                key={part.label}
                                label={part.label}
                                about={about}
                                text={text}
                                draft={part.draft?.(plan)}
                                isWide={part.isWide}
                                isKept={text === ''}
                                openEditModal={openEditModal}
                                onSave={(value) => onChange((latest) => part.change(latest, value.trim()))}
                            />
                        );
                    }
                    const entries = part.read(plan, names);
                    return (
                        entries && (
                            <PlanList
                                key={part.label}
                                label={part.label}
                                noun={part.noun}
                                entries={entries}
                                onEdit={(index) => openEntry(part, index)}
                                onAdd={() => openEntry(part)}
                            />
                        )
                    );
                })}
            </div>
        </details>
    );
}
