/**
 * @module views/dashboard/PlanField
 * One part of the plan: its name, a pencil, and the text. A part the story does not have is not
 * drawn; one that was emptied stays, so it can be written again.
 */

import { EditButton } from '@/components';
import { parseMarkdown } from '@/utils';
import type { DashboardViewProps } from './dashboardTypes';

interface PlanFieldProps {
    label: string;
    text: unknown;
    /** Whose it is, where the page has several of the same. */
    about?: string;
    /** Takes the whole row, not half of it. */
    isWide?: boolean;
    /** Drawn without text too. */
    isKept?: boolean;
    /** The label names one of these, and the text is about it: "Arc" of a person, a "Thread". */
    headingOf?: 'Arc' | 'Thread';
    /** A line under the heading. */
    note?: string;
    openEditModal: DashboardViewProps['openEditModal'];
    onSave: (text: string) => void;
}

/** The icon is small beside text; on a phone the area around it takes the touch. */
const TOUCH = 'shrink-0 max-md:w-11 max-md:h-11 max-md:-my-3 max-md:-mr-3';

/** Two fields to a row where there is room. */
export const PLAN_GRID = 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5';

export function PlanField(props: PlanFieldProps) {
    const { label, text, about, isWide, isKept, headingOf, note, openEditModal, onSave } = props;
    const words = typeof text === 'string' ? text.trim() : '';
    if (!words && !isKept && !headingOf) return null;

    const title = headingOf ? `${headingOf}: ${label}` : about ? `${about}: ${label}` : label;
    return (
        <div className={`min-w-0 ${isWide ? 'md:col-span-2' : ''}`}>
            <div className="flex items-center gap-2">
                <h4
                    className={`min-w-0 flex-1 break-words font-semibold ${headingOf ? 'text-sm text-ink-900' : 'text-xs text-ink-500'}`}
                >
                    {label}
                </h4>
                <EditButton
                    title={headingOf ? headingOf.toLowerCase() : label}
                    about={headingOf ? label : about}
                    onSave={() => openEditModal(title, words, onSave)}
                    className={TOUCH}
                />
            </div>
            {note && <p className="text-xs text-ink-500">{note}</p>}
            {words ? (
                <div
                    className="mt-1 text-sm text-ink-800 leading-relaxed font-serif prose max-w-none break-words [&_p]:!text-sm [&_p]:!leading-relaxed [&>:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: parseMarkdown(words) }}
                />
            ) : (
                <p className="mt-1 text-sm text-ink-500">Nothing yet</p>
            )}
        </div>
    );
}
