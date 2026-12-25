/**
 * @module views/lore/StoryNow
 * Where the story stands: the day, and what people, places and things are like right now. A scene
 * is written with this in mind, so the writer can see here what the notes say and settle a slip.
 */

import { useState } from 'react';
import { FoldedSection } from '@/components';
import { buildStoryNow, formatStoryClockLabel, type NowGroup } from '@/domain/memory';
import type { UnifiedStoryMemory } from '@/types';

interface StoryNowProps {
    memory: UnifiedStoryMemory;
    isInspectorMode: boolean;
    /** Changes a copy of the memory and keeps it. */
    changeMemory: (edit: (memory: UnifiedStoryMemory) => void) => void;
}

/** As many as fit a screen; the rest are one press away. */
const FIRST = 9;

const QUIET_BUTTON =
    'min-h-11 md:min-h-0 px-3 py-1.5 rounded-lg border border-edge-strong bg-surface hover:bg-wash text-xs font-semibold text-ink-800 transition-colors';

function Group({ title, items }: NowGroup) {
    const [isOpen, setIsOpen] = useState(false);
    const shown = isOpen ? items : items.slice(0, FIRST);
    return (
        <section className="space-y-2">
            <h4 className="text-xs font-semibold text-ink-500">{title}</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
                {shown.map((item) => (
                    <li key={item.id} className="min-w-0">
                        <p className="text-sm font-serif text-ink-900 break-words">{item.name}</p>
                        <p className="text-xs text-ink-500 break-words">
                            {item.states.length > 0 && (
                                <span className="font-semibold text-ink-700">{item.states.join(' · ')}</span>
                            )}
                            {item.states.length > 0 && item.kind && ' · '}
                            {item.kind}
                            {item.alsoCalled.length > 0 && `${item.kind ? ', also' : ' Also'} called ${item.alsoCalled.join(', ')}`}
                        </p>
                    </li>
                ))}
            </ul>
            {items.length > FIRST && (
                <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={QUIET_BUTTON}>
                    {isOpen ? 'Show fewer' : `Show all ${items.length}`}
                </button>
            )}
        </section>
    );
}

export function StoryNow({ memory, isInspectorMode, changeMemory }: StoryNowProps) {
    const { groups, fixes, notes } = buildStoryNow(memory);
    if (groups.length === 0 && fixes.length === 0) return null;
    const summary = [formatStoryClockLabel(memory.world_clock), fixes.length > 0 && `${fixes.length} to check`];

    return (
        <FoldedSection title="Where things stand" summary={summary.filter(Boolean).join(' · ')}>
            <p className="text-sm text-ink-700">{summary[0]}</p>
            {fixes.length > 0 && (
                <ul className="divide-y divide-gold-edge border-y border-gold-edge">
                    {fixes.map((fix) => (
                        <li key={fix.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-2">
                            <p className="min-w-0 flex-1 text-sm text-ink-800 break-words">{fix.text}</p>
                            <button type="button" onClick={() => changeMemory(fix.apply)} className={`${QUIET_BUTTON} self-start`}>
                                {fix.action}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {groups.map((group) => (
                <Group key={group.title} {...group} />
            ))}
            {isInspectorMode && notes.length > 0 && (
                <ul className="font-mono text-xs text-ink-500 space-y-1">
                    {notes.map((note, index) => (
                        <li key={index}>{note}</li>
                    ))}
                </ul>
            )}
        </FoldedSection>
    );
}
