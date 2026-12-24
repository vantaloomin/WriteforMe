/**
 * @module views/directive/ChangeRows
 * What a change alters, in full: each field with the words that go struck through and the words
 * that come marked. Where little is kept, the old text is read first and the new text after it.
 */

import type React from 'react';
import { passageDiff } from '@/domain/editing';
import type { DirectiveChangeRow } from '@/domain/story';
import { MoreFields } from './MoreFields';

/** Emphasis marks are kept in the story but only get in the way of comparing words. */
const words = (text: string): string => text.replace(/\*\*|__/g, '');

/** A number or a few words: read side by side on one line. */
const ONE_LINE = 48;

export function Redline({ before, after }: { before: string; after: string }) {
    if (before && after && before.length + after.length <= ONE_LINE) {
        return (
            <p>
                <del className="passage-cut">{words(before)}</del> → <ins className="passage-added">{words(after)}</ins>
            </p>
        );
    }
    const parts = before && after ? passageDiff(words(before), words(after)) : null;
    if (parts) {
        return (
            <p className="whitespace-pre-wrap">
                {parts.map((part, at) =>
                    part.kind === 'cut' ? (
                        <del key={at} className="passage-cut">
                            {part.text}
                        </del>
                    ) : part.kind === 'added' ? (
                        <ins key={at} className="passage-added">
                            {part.text}
                        </ins>
                    ) : (
                        part.text
                    )
                )}
            </p>
        );
    }
    return (
        <>
            {before && (
                <p className="whitespace-pre-wrap">
                    <del className="passage-cut">{words(before)}</del>
                </p>
            )}
            {after && (
                <p className="whitespace-pre-wrap">
                    <ins className="passage-added">{words(after)}</ins>
                </p>
            )}
        </>
    );
}

export function ChangeRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-[9rem_minmax(0,1fr)] gap-x-4 gap-y-0.5">
            <dt className="text-xs text-ink-600 sm:pt-[0.3rem]">{label}</dt>
            <dd className="min-w-0 break-words space-y-2 font-serif text-[0.9375rem] leading-relaxed text-ink-900">
                {children}
            </dd>
        </div>
    );
}

/** How much of something new is read at once. A single row past it is not worth a press. */
const NEW_ROWS = 5;

export interface ChangeRowsProps {
    rows: DirectiveChangeRow[];
    /** Everything in it is new, so marking every word as added would say nothing. */
    isNew?: boolean;
    /** Rows that say what else comes of the change. */
    children?: React.ReactNode;
}

export function ChangeRows({ rows, isNew = false, children }: ChangeRowsProps) {
    const show = (row: DirectiveChangeRow) => (
        <ChangeRow key={row.id} label={row.field.label}>
            {row.field.isAsk || (isNew && !row.before) ? (
                <p className="whitespace-pre-wrap">{words(row.after)}</p>
            ) : (
                <Redline before={row.before} after={row.after} />
            )}
        </ChangeRow>
    );
    const shown = isNew && rows.length > NEW_ROWS + 1 ? NEW_ROWS : rows.length;
    return (
        <>
            <dl className="space-y-3">
                {rows.slice(0, shown).map(show)}
                {children}
            </dl>
            {shown < rows.length && (
                <MoreFields>
                    <dl className="space-y-3">{rows.slice(shown).map(show)}</dl>
                </MoreFields>
            )}
        </>
    );
}
