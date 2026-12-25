/**
 * @module components/common/ReaderTitleField
 * The title of a `ReaderDialog` as a field: typed where it is read, saved when it is left or the
 * dialog closes. Something just added opens with its name selected, ready to be typed over.
 */

import { useEffect, useRef, useState } from 'react';

export interface ReaderTitleFieldProps {
    /** Names the field for assistive tech, e.g. "Sequence name". */
    label: string;
    value: string;
    maxLength?: number;
    /** Selects the text once, when the thing was just added. */
    isNew?: boolean;
    /**
     * Something to read first and rename at times: it looks like a plain title until it is
     * pointed at or typed in, and Escape gives the old name back instead of closing.
     */
    plain?: boolean;
    /** Returns false when the name cannot be had, which gives the old one back. */
    onCommit: (value: string) => boolean | void;
    testId?: string;
}

const TEXT = 'font-[inherit] leading-snug px-2 py-1 border break-words whitespace-pre-wrap';

export function ReaderTitleField({
    label,
    value,
    maxLength = 120,
    isNew = false,
    plain = false,
    onCommit,
    testId
}: ReaderTitleFieldProps) {
    const [name, setName] = useState(value);
    useEffect(() => setName(value), [value]);
    const ref = useRef<HTMLTextAreaElement | null>(null);
    const givenUp = useRef(false);
    useEffect(() => {
        if (!isNew) return;
        ref.current?.focus();
        ref.current?.select();
    }, [isNew]);

    const commit = () => {
        const clean = name.trim();
        if (givenUp.current || !clean) setName(value);
        else if (clean !== value && onCommit(clean) === false) setName(value);
        givenUp.current = false;
    };

    return (
        // The copy under the field gives it the height of its text, up to five lines.
        <span className="grid min-w-0 max-h-36 overflow-hidden">
            <span
                aria-hidden="true"
                className={`${TEXT} invisible border-transparent [grid-area:1/1] min-w-0`}
            >
                {name || ' '}
            </span>
            <textarea
                ref={ref}
                data-testid={testId}
                aria-label={label}
                value={name}
                maxLength={maxLength}
                rows={1}
                onChange={(e) => setName(e.target.value.replace(/\n/g, ' '))}
                onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing) return;
                    // A name is one line: Enter is done, not a new line.
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape' && plain && !isNew) {
                        e.preventDefault();
                        givenUp.current = true;
                        e.currentTarget.blur();
                    }
                }}
                onBlur={commit}
                className={`${TEXT} [grid-area:1/1] w-full h-full min-h-11 md:min-h-0 rounded-lg resize-none outline-none focus:border-gold focus:bg-surface max-md:py-2 ${
                    plain
                        ? 'bg-transparent border-transparent hover:border-edge-strong [@media(hover:none)]:border-edge-strong'
                        : 'bg-surface border-edge-strong'
                }`}
            />
        </span>
    );
}
