/**
 * @module components/common/ProviderSelect
 * The model service picker, in Model Options and on New Story. A list rather than a row of
 * buttons: there are eight services and the row wrapped onto two or three lines.
 */

import React from 'react';
import { ChevronDown } from '@/components/icons';
import { PROVIDER_NAMES, type ProviderId } from '@/types';

export interface ProviderOption {
    id: string;
    label: string;
}

export const PROVIDER_TABS: readonly ProviderOption[] = (Object.keys(PROVIDER_NAMES) as ProviderId[]).map(
    (id) => ({
        id,
        label: PROVIDER_NAMES[id]
    })
);

export interface ProviderSelectProps {
    /** What the list is for; read out by screen readers and not shown. */
    name: string;
    value: string;
    options: readonly ProviderOption[];
    onChange: (id: string) => void;
}

export const ProviderSelect: React.FC<ProviderSelectProps> = ({ name, value, options, onChange }) => (
    <div className="relative w-full sm:w-64">
        <ChevronDown
            size={15}
            aria-hidden="true"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none"
        />
        <select
            aria-label={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full appearance-none min-h-11 md:min-h-0 bg-surface border border-edge-strong rounded-lg px-3 py-1.5 pr-9 text-xs max-md:text-base text-ink-800 focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none transition-colors cursor-pointer"
        >
            {options.map((option) => (
                <option key={option.id} value={option.id}>
                    {option.label}
                </option>
            ))}
        </select>
    </div>
);
