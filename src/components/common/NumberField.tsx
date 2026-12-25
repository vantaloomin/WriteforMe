/**
 * @module components/common/NumberField
 * A number with bounds. What is typed counts as soon as it is within them; on the way there
 * ("1" of "120") nothing is changed, and leaving the field brings the rest within them.
 */

import React, { useState } from 'react';
import { useSettingHelp } from './SettingRow';

export interface NumberFieldProps {
    /** Read out by screen readers. Leave it out inside a `label`. */
    name?: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    className?: string;
}

export function NumberField({
    name,
    value,
    onChange,
    min = -Infinity,
    max = Infinity,
    step,
    className = 'w-full'
}: NumberFieldProps) {
    const [typed, setTyped] = useState<string | null>(null);
    const help = useSettingHelp();

    const leave = () => {
        const number = parseFloat(typed ?? '');
        const kept = Math.min(max, Math.max(min, number));
        if (Number.isFinite(kept) && kept !== value) onChange(kept);
        setTyped(null);
    };
    return (
        <input
            type="number"
            aria-label={name}
            aria-describedby={help}
            value={typed ?? value}
            min={Number.isFinite(min) ? min : undefined}
            max={Number.isFinite(max) ? max : undefined}
            step={step}
            onChange={(e) => {
                setTyped(e.target.value);
                const number = parseFloat(e.target.value);
                if (number >= min && number <= max) onChange(number);
            }}
            onBlur={leave}
            className={`${className} min-h-11 md:min-h-[2.25rem] bg-surface border border-edge-strong rounded-lg px-3 text-xs max-md:text-base font-normal tabular-nums text-ink-900 focus:border-gold outline-none`}
        />
    );
}
