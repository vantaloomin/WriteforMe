/**
 * @module components/cards/SceneLensSelect
 * Picks the narrative lens a scene is written through, in the scene reader.
 */

import { groupNarrativeModesForSelect, lensLabel, resolveNarrativeModeId } from '@/config';

export interface SceneLensSelectProps {
    value?: string;
    modes: Record<string, unknown>;
    /** False while lenses are switched off for generation: the choice is kept but marked. */
    enabled?: boolean;
    onChange: (mode: string) => void;
}

export function SceneLensSelect({
    value,
    modes,
    enabled = true,
    onChange
}: SceneLensSelectProps) {
    const resolvedLens = resolveNarrativeModeId(value || 'BASELINE_NEUTRAL', modes);
    const activeModeMeta = modes[resolvedLens] as { context?: string } | undefined;
    const { grouped, uncategorized, hasCategories } = groupNarrativeModesForSelect(modes);
    const hasMissingCurrent =
        Boolean(resolvedLens) && !Object.prototype.hasOwnProperty.call(modes, resolvedLens);
    return (
        <>
            <select
                value={resolvedLens}
                title={activeModeMeta?.context || undefined}
                aria-label="Lens"
                onChange={(e) => onChange(e.target.value)}
                className="max-w-full min-w-0 [field-sizing:content] outline-none cursor-pointer bg-transparent text-ink-900 text-sm rounded-md hover:bg-wash focus-visible:ring-1 focus-visible:ring-gold -ml-1"
            >
                {hasMissingCurrent && (
                    <option value={resolvedLens}>{lensLabel(resolvedLens)}</option>
                )}
                {hasCategories ? (
                    <>
                        {grouped.map((grp) => (
                            <optgroup key={grp.category} label={grp.category}>
                                {grp.keys.map((modeKey) => (
                                    <option key={modeKey} value={modeKey}>
                                        {lensLabel(modeKey)}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                        {uncategorized.length > 0 && (
                            <optgroup label="Your own">
                                {uncategorized.map((modeKey) => (
                                    <option key={modeKey} value={modeKey}>
                                        {lensLabel(modeKey)}
                                    </option>
                                ))}
                            </optgroup>
                        )}
                    </>
                ) : (
                    Object.keys(modes).map((modeKey) => (
                        <option key={modeKey} value={modeKey}>
                            {lensLabel(modeKey)}
                        </option>
                    ))
                )}
            </select>
            {!enabled && resolvedLens !== 'BASELINE_NEUTRAL' && (
                <span className="text-xs text-ink-500">Lenses are switched off</span>
            )}
        </>
    );
}
