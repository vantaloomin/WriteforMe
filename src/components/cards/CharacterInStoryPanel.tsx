/**
 * @module components/cards/CharacterInStoryPanel
 * What has become of someone by now, on a tab of the character reader: what happened to them, how
 * they are, where their arc goes, how they see the others, and whether they are alive. What is
 * edited on another page links there.
 */

import React from 'react';
import { VIEW_LABELS } from '@/config';
import { characterInStory } from '@/domain/cast/characterInStory';
import { castTextAsMarkdown } from '@/domain/cast/castText';
import { deadCharacters, deadMarkOf, type DeadMark } from '@/domain/continuity/deadCharacters';
import { parseMarkdown } from '@/utils';
import { EditButton } from '../common/EditButton';
import { MenuField } from '../common/MenuField';
import type { CharacterCardCharacter } from './CharacterCard';
import { characterPart } from './characterReaderSections';

export interface CharacterInStoryPanelProps {
    character: CharacterCardCharacter;
    story: Record<string, unknown>;
    onEdit?: (fieldPath: string, label: string, currentValue: string) => void;
    onNavigateView?: (viewId: string) => void;
    /** Overrules what the story says about them being dead. */
    onMark?: (mark: DeadMark) => void;
}

const HEADING = 'text-sm font-semibold text-ink-500';
const TEXT = 'font-serif text-base leading-[1.7] text-ink-900 break-words';

function Section(props: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
    return (
        <section>
            <div className="flex items-center justify-between gap-2 min-h-8 mb-1">
                <h3 className={HEADING}>{props.title}</h3>
                {props.aside}
            </div>
            {props.children}
        </section>
    );
}

export function CharacterInStoryPanel(props: CharacterInStoryPanelProps) {
    const { character, story, onEdit, onNavigateView, onMark } = props;
    const { state, stateScene, arc, ties } = characterInStory(character, story);
    const events = characterPart(character, 'story_events');
    const mark = deadMarkOf(character);
    const isDead = deadCharacters({ ...story, cast: [character] }).some(
        ({ name }) => name === character.name
    );
    const wouldBeDead = deadCharacters({ ...story, cast: [{ ...character, deceased: undefined }] }).some(
        ({ name }) => name === character.name
    );
    const pageLink = (view: 'dashboard' | 'relationships') =>
        onNavigateView && (
            <button
                type="button"
                onClick={() => onNavigateView(view)}
                className="min-h-11 md:min-h-0 text-xs font-bold text-gold-ink hover:underline cursor-pointer"
            >
                {VIEW_LABELS[view]}
            </button>
        );

    return (
        <>
            <Section
                title={events.label}
                aside={
                    onEdit && (
                        <EditButton
                            className="w-10 h-10 -mr-2 -my-1 shrink-0"
                            title={events.label}
                            onSave={() => onEdit(events.field, events.label, events.text)}
                        />
                    )
                }
            >
                {events.text ? (
                    <div
                        className="prose max-w-none font-serif break-words [&_p]:leading-[1.7] [&_li]:leading-[1.7]"
                        dangerouslySetInnerHTML={{ __html: parseMarkdown(castTextAsMarkdown(events.text)) }}
                    />
                ) : (
                    <p className="text-sm text-ink-500">Nothing yet</p>
                )}
            </Section>
            {state.length > 0 && (
                <Section title={stateScene ? `After scene ${stateScene}` : 'Now'}>
                    <dl className="grid sm:grid-cols-[auto_minmax(0,1fr)] gap-x-5 sm:gap-y-2">
                        {state.map((fact) => (
                            <div key={fact.label} className="contents">
                                <dt className="text-sm text-ink-500 sm:pt-1">{fact.label}</dt>
                                <dd className={`${TEXT} max-sm:mb-3`}>{fact.text}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>
            )}
            {arc && (
                <Section title="Arc" aside={pageLink('dashboard')}>
                    <p className={TEXT}>{arc}</p>
                </Section>
            )}
            {ties.length > 0 && (
                <Section title="How they see the others" aside={pageLink('relationships')}>
                    <ul className="space-y-3">
                        {ties.map((tie) => (
                            <li key={tie.name} className={TEXT}>
                                <span className="font-bold">{tie.name}</span>
                                {tie.trust && (
                                    <span className="font-sans text-sm text-ink-500">
                                        {' '}
                                        · trust {tie.trust} of 10
                                    </span>
                                )}
                                <br />
                                {tie.text}
                            </li>
                        ))}
                    </ul>
                </Section>
            )}
            {onMark && (
                <Section title="Alive or dead">
                    <MenuField
                        name="Alive or dead"
                        value={mark}
                        onChange={(next) => onMark(next as DeadMark)}
                    >
                        <option value="story">As the story tells it: {wouldBeDead ? 'dead' : 'alive'}</option>
                        <option value="alive">Alive</option>
                        <option value="dead">Dead</option>
                    </MenuField>
                    {isDead && (
                        <p className="mt-2 text-sm text-ink-500">
                            New scenes keep them dead, unless the plan has them in a flashback or as a ghost.
                        </p>
                    )}
                </Section>
            )}
        </>
    );
}
