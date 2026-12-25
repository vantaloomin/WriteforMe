/**
 * @module views/dashboard/PlanField
 * One part of the plan: its name, a pencil, and the text. Nothing is drawn while it has no text.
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
    /** The label names a thread or a person that more fields follow, so it stays without text too. */
    isHeading?: boolean;
    /** A line under the heading. */
    note?: string;
    openEditModal: DashboardViewProps['openEditModal'];
    onSave: (text: string) => void;
}

/** The icon is small beside text; on a phone the area around it takes the touch. */
const TOUCH = 'shrink-0 max-md:w-11 max-md:h-11 max-md:-my-3';

/** Two fields to a row where there is room. */
export const PLAN_GRID = 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5';

export function PlanField({ label, text, about, isWide, isHeading, note, openEditModal, onSave }: PlanFieldProps) {
    const words = typeof text === 'string' ? text.trim() : '';
    if (!words && !isHeading) return null;
    return (
        <div className={`min-w-0 ${isWide ? 'md:col-span-2' : ''}`}>
            <div className="flex items-center gap-1">
                <h4 className={`min-w-0 break-words font-semibold ${isHeading ? 'text-sm text-ink-900' : 'text-xs text-ink-500'}`}>
                    {label}
                </h4>
                <EditButton
                    title={label}
                    about={about}
                    onSave={() => openEditModal(about ? `${about}: ${label}` : label, words, onSave)}
                    className={TOUCH}
                />
            </div>
            {note && <p className="text-xs text-ink-500">{note}</p>}
            {words && (
                <div
                    className="mt-1 text-sm text-ink-800 leading-relaxed font-serif prose max-w-none break-words [&>:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: parseMarkdown(words) }}
                />
            )}
        </div>
    );
}
