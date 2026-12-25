/**
 * @module components/common/FoldRow
 * A row of a list that opens on what is in it. For a card that folds, see `FoldedSection`.
 */

import React, { useId, useState } from 'react';
import { ChevronDown } from '@/components/icons';

export interface FoldRowProps {
    /** What the row says while it is closed. It stays as the heading of what opens. */
    heading: React.ReactNode;
    startsOpen?: boolean;
    children: React.ReactNode;
}

export function FoldRow({ heading, startsOpen = false, children }: FoldRowProps) {
    const [isOpen, setIsOpen] = useState(startsOpen);
    const contentId = useId();
    return (
        <div>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-controls={isOpen ? contentId : undefined}
                className="w-full min-h-[3.25rem] py-2.5 flex items-center gap-3 text-left text-sm font-semibold text-ink-900 cursor-pointer"
            >
                <span className="flex-1 min-w-0">{heading}</span>
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>
            {isOpen && <div id={contentId}>{children}</div>}
        </div>
    );
}
