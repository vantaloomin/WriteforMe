/**
 * @module views/setup/WordCountField
 * The book's length in words, typed freely: it is only brought into range when the author is done.
 */

import { useEffect, useState } from 'react';
import { LENGTH_CONTROL } from '@/domain/story';

const MAX_TARGET_WORDS = 500_000;

export interface WordCountFieldProps {
    value: number;
    onChange: (words: number) => void;
}

export function WordCountField({ value, onChange }: WordCountFieldProps) {
    const [text, setText] = useState(String(value));
    useEffect(() => setText(String(value)), [value]);

    const finish = (): void => {
        const asked = parseInt(text, 10) || value;
        const words = Math.min(MAX_TARGET_WORDS, Math.max(LENGTH_CONTROL.MIN_TARGET_WORDS, asked));
        setText(String(words));
        onChange(words);
    };
    return (
        <input
            type="number"
            inputMode="numeric"
            min={LENGTH_CONTROL.MIN_TARGET_WORDS}
            max={MAX_TARGET_WORDS}
            step="any"
            value={text}
            onChange={(e) => {
                setText(e.target.value);
                const words = parseInt(e.target.value, 10);
                // Kept while typing too, so starting the story without leaving the field uses it.
                if (words >= LENGTH_CONTROL.MIN_TARGET_WORDS && words <= MAX_TARGET_WORDS) onChange(words);
            }}
            onBlur={finish}
            aria-label="Length in words"
            className="w-full bg-surface border border-edge-strong rounded-xl p-3 text-xs text-ink-800 font-mono font-bold focus:border-gold outline-none shadow-2xs"
        />
    );
}
