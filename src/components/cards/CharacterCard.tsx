/**
 * @module components/cards/CharacterCard
 * Who someone is, at a glance: their face, name and role, a few lines about them, what they want
 * and their flaw. Everything else about them is in the reader, which the card opens.
 */

import { STORY_ROLE_PRESETS } from '@/config';
import { CHARACTER_LABELS } from '@/config/storyFieldLabels';
import type { VoiceCastMember } from '@/domain/audio';
import { knownCastFact } from '@/domain/cast/castText';
import { InlineChoiceField } from '../common/InlineChoiceField';

export interface CharacterCardCharacter extends VoiceCastMember {
    role?: string;
    aliases?: string[];
    summary?: string;
    why_it_makes_sense?: string;
    what_it_costs_them?: string;
    way_of_living?: string;
    why_it_is_appealing?: string;
    shared_outlook?: string;
    why_they_are_tempting?: string;
    the_hidden_trap?: string;
    how_they_ended_up?: string;
    human_sympathy?: string;
    the_wake_up_call?: string;
    audio_voice_id?: string;
    voice_sample?: string;
    vocal_cadence?: string;
    voice_seed?: number;
    details?: {
        appearance?: string;
        story_events?: string;
        history?: string;
        deep_profile?: string;
        [key: string]: unknown;
    };
}

export interface CharacterCardProps {
    character: CharacterCardCharacter;
    portraitSrc?: string | null;
    isDead?: boolean;
    onOpen: () => void;
    onEditRole: (role: string) => void;
}

export function CharacterCard({ character, portraitSrc, isDead, onOpen, onEditRole }: CharacterCardProps) {
    const name = character.name || 'Unnamed';
    const facts = (['core_desire', 'core_flaw'] as const)
        .map((field) => ({ label: CHARACTER_LABELS[field], text: knownCastFact(character[field]) }))
        .filter((fact) => fact.text);
    return (
        <article className="character-card h-full bg-surface rounded-2xl border border-edge shadow-sm p-5 space-y-4">
            <div className="flex items-start gap-4">
                <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={onOpen}
                    className="shrink-0 w-16 h-20 rounded-xl overflow-hidden bg-gold-tint border border-gold-edge flex items-center justify-center text-gold-ink font-bold font-serif text-2xl cursor-pointer"
                >
                    {portraitSrc ? (
                        <img src={portraitSrc} alt="" className="w-full h-full object-cover object-top" />
                    ) : (
                        name.charAt(0).toUpperCase()
                    )}
                </button>
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold font-serif text-ink-900 leading-snug break-words">
                        {name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <InlineChoiceField
                            label={CHARACTER_LABELS.role}
                            value={character.role || ''}
                            placeholder={CHARACTER_LABELS.role}
                            options={STORY_ROLE_PRESETS}
                            onCommit={onEditRole}
                            className="text-sm text-ink-600 max-md:min-h-11 md:py-0.5"
                        />
                        {isDead && (
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full border border-edge-strong text-ink-600">
                                Dead
                            </span>
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onOpen}
                    aria-label={`Open ${name}`}
                    className="shrink-0 min-h-11 md:min-h-[2.25rem] px-4 rounded-xl text-xs font-bold text-ink-800 bg-surface hover:bg-lift border border-edge-strong cursor-pointer transition-colors"
                >
                    Open
                </button>
            </div>
            {character.summary && (
                <p className="text-sm text-ink-800 leading-relaxed line-clamp-6">{character.summary}</p>
            )}
            {facts.length > 0 && (
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                    {facts.map((fact) => (
                        <div key={fact.label} className="contents">
                            <dt className="font-semibold text-ink-500">{fact.label}</dt>
                            <dd className="text-ink-800 leading-relaxed line-clamp-3">{fact.text}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </article>
    );
}
