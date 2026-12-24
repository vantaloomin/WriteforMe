/**
 * @module views/writer/ManuscriptBeatAnalysis
 * Per-beat expandable Analysis & directives block inside the beats list.
 */

import { ChevronDown, ChevronRight, HumanStructuredValue } from '@/components';
import type { WriterBeatRecord, WriterManuscriptPaneProps } from './writerTypes';

type ManuscriptBeatAnalysisProps = {
    beat: WriterBeatRecord;
    bId: string;
    charIntentFormatted: string;
    atmosphereFormatted: string;
    epistemicFormatted: string;
    authorialFormatted: string;
    isAnalysisExpanded: boolean;
    toggleBeatAnalysis: WriterManuscriptPaneProps['toggleBeatAnalysis'];
    isInspectorMode: boolean;
};

export function formatBeatAnalysisBlock(raw: unknown): string {
    if (!raw) return '';
    if (typeof raw === 'object') {
        try {
            return JSON.stringify(raw, null, 2);
        } catch {
            return String(raw);
        }
    }
    return String(raw).trim();
}

export function formatBeatAtmosphere(raw: WriterBeatRecord['atmosphere_and_feel']): string {
    if (!raw) return '';
    if (typeof raw === 'object') {
        const anchorsSource = Array.isArray(raw.cognitive_sensory_filters)
            ? raw.cognitive_sensory_filters.join('\n- ')
            : Array.isArray(raw.sensory_anchors)
              ? raw.sensory_anchors.join('\n- ')
              : String(raw.sensory_anchors || raw.cognitive_sensory_filters || '');
        const parts: string[] = [];
        if (raw.mood) parts.push(`Mood: ${raw.mood}`);
        if (anchorsSource) parts.push(`Sensory Filters:\n- ${anchorsSource}`);
        if (raw.subtext) parts.push(`Subtext: ${raw.subtext}`);
        return parts.join('\n\n');
    }
    return String(raw).trim();
}

export function getBeatPivotText(beat: WriterBeatRecord): string {
    if (beat.beat_structure && typeof beat.beat_structure === 'object') {
        return String(beat.beat_structure.pivot || beat.beat_structure.start || '');
    }
    if (beat.pivot) return String(beat.pivot);
    if (beat.beat_structure) return String(beat.beat_structure);
    return '';
}

export function ManuscriptBeatAnalysis({
    beat,
    bId,
    charIntentFormatted,
    atmosphereFormatted,
    epistemicFormatted,
    authorialFormatted,
    isAnalysisExpanded,
    toggleBeatAnalysis,
    isInspectorMode,
}: ManuscriptBeatAnalysisProps) {
    return (
        <>
                                                        <div className="border border-edge-strong rounded-xl overflow-hidden bg-mist-50/40">
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleBeatAnalysis(bId)}
                                                                className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold text-ink-600 hover:text-ink-900 hover:bg-wash transition-colors cursor-pointer"
                                                            >
                                                                <span className="flex items-center gap-1.5">
                                                                    Analysis & directives
                                                                </span>
                                                                <span className="flex items-center gap-1 text-xs text-gold-ink font-semibold">
                                                                    {isAnalysisExpanded ? (
                                                                        <ChevronDown size={12} />
                                                                    ) : (
                                                                        <ChevronRight size={12} />
                                                                    )}
                                                                    {isAnalysisExpanded ? 'Hide' : 'Show Details'}
                                                                </span>
                                                            </button>
                                                            {isAnalysisExpanded && (
                                                                <div className="p-3.5 pt-2.5 space-y-3 text-xs border-t border-edge-strong bg-surface">
                                                                    {charIntentFormatted && (
                                                                        <div>
                                                                            <span className="text-xs font-bold text-iris-800 block mb-1">
                                                                                Character intent & speech acts:
                                                                            </span>
                                                                            {isInspectorMode ? (
                                                                                <pre className="text-xs sm:text-sm text-ink-800 bg-iris-tint p-2.5 rounded-lg border border-iris-edge font-sans whitespace-pre-wrap leading-relaxed">
                                                                                    {charIntentFormatted}
                                                                                </pre>
                                                                            ) : (
                                                                                <div className="text-xs sm:text-sm text-ink-800 bg-iris-tint p-2.5 rounded-lg border border-iris-edge font-sans leading-relaxed">
                                                                                    <HumanStructuredValue
                                                                                        value={
                                                                                            beat.character_intent ||
                                                                                            charIntentFormatted
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    {atmosphereFormatted && (
                                                                        <div>
                                                                            <span className="text-xs font-bold text-lagoon-800 block mb-1">
                                                                                Atmosphere & cognitive filters:
                                                                            </span>
                                                                            {isInspectorMode ? (
                                                                                <pre className="text-xs sm:text-sm text-ink-800 bg-lagoon-tint p-2.5 rounded-lg border border-lagoon-edge font-sans whitespace-pre-wrap leading-relaxed">
                                                                                    {atmosphereFormatted}
                                                                                </pre>
                                                                            ) : (
                                                                                <div className="text-xs sm:text-sm text-ink-800 bg-lagoon-tint p-2.5 rounded-lg border border-lagoon-edge font-sans leading-relaxed">
                                                                                    <HumanStructuredValue
                                                                                        value={
                                                                                            beat.atmosphere_and_feel ||
                                                                                            atmosphereFormatted
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    {epistemicFormatted && (
                                                                        <div>
                                                                            <span className="text-xs font-bold text-plum-800 block mb-1">
                                                                                Epistemic boundaries:
                                                                            </span>
                                                                            {isInspectorMode ? (
                                                                                <pre className="text-xs sm:text-sm text-ink-800 bg-plum-tint p-2.5 rounded-lg border border-plum-edge font-sans whitespace-pre-wrap leading-relaxed">
                                                                                    {epistemicFormatted}
                                                                                </pre>
                                                                            ) : (
                                                                                <div className="text-xs sm:text-sm text-ink-800 bg-plum-tint p-2.5 rounded-lg border border-plum-edge font-sans leading-relaxed">
                                                                                    <HumanStructuredValue
                                                                                        value={
                                                                                            beat.epistemic_boundaries ||
                                                                                            epistemicFormatted
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    {authorialFormatted && (
                                                                        <div>
                                                                            <span className="text-xs font-bold text-blush-800 block mb-1">
                                                                                Authorial intent:
                                                                            </span>
                                                                            {isInspectorMode ? (
                                                                                <pre className="text-xs sm:text-sm text-ink-800 bg-blush-tint p-2.5 rounded-lg border border-blush-edge font-sans whitespace-pre-wrap leading-relaxed">
                                                                                    {authorialFormatted}
                                                                                </pre>
                                                                            ) : (
                                                                                <div className="text-xs sm:text-sm text-ink-800 bg-blush-tint p-2.5 rounded-lg border border-blush-edge font-sans leading-relaxed">
                                                                                    <HumanStructuredValue
                                                                                        value={
                                                                                            beat.authorial_intent ||
                                                                                            authorialFormatted
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
        </>
    );
}
