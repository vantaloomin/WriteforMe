/**
 * @module components/cards/CharacterReader
 * One character at reading size: a large dialog (full screen on a phone) with a tab per long
 * text, one for what the story has made of them and one for their voice.
 */

import React, { useEffect, useRef, useState } from 'react';
import { CORNER_ROLE_OPTIONS, cornerRoleLabel } from '@/config';
import { CHARACTER_LABELS } from '@/config/storyFieldLabels';
import { castTextAsMarkdown } from '@/domain/cast/castText';
import { parseMarkdown } from '@/utils';
import { EditButton } from '../common/EditButton';
import { InlineChoiceField } from '../common/InlineChoiceField';
import { ReaderDialog } from '../common/ReaderDialog';
import { ReaderTitleField } from '../common/ReaderTitleField';
import type { CharacterCardCharacter } from './CharacterCard';
import { CharacterInStoryPanel, type CharacterInStoryPanelProps } from './CharacterInStoryPanel';
import { PortraitActions, type PortraitActionsProps } from './CharacterPortraitActions';
import { ReaderPortrait, ReaderPortraitZoom } from './CharacterReaderPortrait';
import {
    READER_SECTION_TITLES,
    characterReaderSections,
    isWhoTheyAre,
    type ReaderPart,
    type ReaderSectionId
} from './characterReaderSections';

export interface CharacterReaderProps extends Pick<CharacterInStoryPanelProps, 'onNavigateView' | 'onMark'> {
    character: CharacterCardCharacter;
    /** Without it there is no tab on what the story has made of them. */
    story?: Record<string, unknown>;
    /** What stands on the Voice tab. Without it there is none. */
    voice?: React.ReactNode;
    /** The tab to open on; the first one if the character lacks it. */
    section?: ReaderSectionId;
    onSectionChange?: (section: ReaderSectionId) => void;
    portraitSrc?: string | null;
    portraitActions?: Omit<PortraitActionsProps, 'name' | 'hasPortrait'>;
    onClose: () => void;
    /** Moves to the previous (-1) or next (1) character. Leave out to hide the arrows. */
    onStep?: (delta: -1 | 1) => void;
    hasPrevious?: boolean;
    hasNext?: boolean;
    /** Opens the editor on a longer text. Without it the reader is read-only. */
    onEdit?: (fieldPath: string, label: string, currentValue: string) => void;
    /** Saves a short field edited in place. */
    onEditInline?: (fieldPath: string, value: string) => void;
}

/** A text of the character, at reading size. */
const READER_TEXT = 'prose max-w-none font-serif break-words [&_p]:leading-[1.7] [&_li]:leading-[1.7]';

const TABS: ReaderSectionId[] = ['profile', 'story', 'history', 'sheet', 'interview', 'voice'];

export function CharacterReader(props: CharacterReaderProps) {
    const { character, section, portraitSrc, onSectionChange, onClose, onEdit, onEditInline } = props;
    const sections = characterReaderSections(character, { withEmpty: Boolean(onEdit) });
    const [asked, setAsked] = useState<ReaderSectionId | undefined>(section);
    const tabs = TABS.filter(
        (id) =>
            sections.some((one) => one.id === id) ||
            (id === 'story' && props.story) ||
            (id === 'voice' && props.voice)
    );
    const active = tabs.find((id) => id === asked) || tabs[0];
    const parts = sections.find((one) => one.id === active)?.parts || [];
    const single = parts.length === 1 && active !== 'profile' ? parts[0] : null;
    const bodyRef = useRef<HTMLDivElement | null>(null);
    const [zoomed, setZoomed] = useState(false);
    const zoomOpener = useRef<HTMLElement | null>(null);
    const zoom = () => {
        zoomOpener.current = document.activeElement as HTMLElement | null;
        setZoomed(true);
    };
    const pick = (id: ReaderSectionId) => {
        setAsked(id);
        onSectionChange?.(id);
    };

    useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }, [active, character.id, character.name]);

    useEffect(() => setZoomed(false), [character.name]);

    // Focus goes back to the portrait that opened the full-size view.
    useEffect(() => {
        if (!zoomed) zoomOpener.current?.focus?.();
    }, [zoomed]);

    const name = character.name || 'character';
    const actions = props.portraitActions && (
        <PortraitActions {...props.portraitActions} name={name} hasPortrait={Boolean(portraitSrc)} />
    );
    const pencil = (part: ReaderPart, className: string) =>
        onEdit && (
            <EditButton
                className={className}
                title={part.label}
                value={part.text}
                onSave={() => onEdit(part.field, part.label, part.text)}
            />
        );

    const textOf = (part: ReaderPart) => (
        <section key={part.field}>
            {!single && (
                <div className="flex items-center justify-between gap-2 min-h-8 mb-1">
                    <h3 className="text-sm font-semibold text-ink-500">{part.label}</h3>
                    {pencil(part, 'w-10 h-10 -mr-2 -my-1 shrink-0')}
                </div>
            )}
            {part.text ? (
                <div
                    className={READER_TEXT}
                    dangerouslySetInnerHTML={{
                        __html: parseMarkdown(
                            active === 'history' ? castTextAsMarkdown(part.text) : part.text
                        )
                    }}
                />
            ) : (
                <p className="text-sm text-ink-500">Nothing yet</p>
            )}
        </section>
    );

    return (
        <ReaderDialog
            className="character-reader"
            label={name}
            noun="character"
            title={
                onEditInline ? (
                    <ReaderTitleField
                        key={character.id || name}
                        label={CHARACTER_LABELS.name}
                        value={character.name || ''}
                        plain
                        onCommit={(next) => onEditInline('name', next)}
                    />
                ) : (
                    character.name
                )
            }
            // In line with the name, which is a field and has room around it.
            subtitle={character.role && <span className={onEditInline ? 'pl-2' : ''}>{character.role}</span>}
            // Beside the text on a wide screen; below that a thumbnail here, large on Profile.
            lead={
                portraitSrc && (
                    <ReaderPortrait
                        src={portraitSrc}
                        name={name}
                        className="lg:hidden w-10 h-[3.25rem] rounded-lg"
                        onZoom={zoom}
                    />
                )
            }
            onClose={onClose}
            onStep={props.onStep}
            hasPrevious={props.hasPrevious ?? true}
            hasNext={props.hasNext ?? true}
            // The full-size portrait closes first, and holds the arrows while it is up.
            onKeyFirst={(key) => {
                if (!zoomed) return false;
                if (key === 'Escape') setZoomed(false);
                return true;
            }}
            overlay={
                zoomed &&
                portraitSrc && (
                    <ReaderPortraitZoom src={portraitSrc} name={name} onClose={() => setZoomed(false)} />
                )
            }
            bar={
                (tabs.length > 1 || (single && onEdit)) && (
                    <div className="flex items-center border-b border-edge shrink-0">
                        <div
                            role="tablist"
                            data-overflow-ok="the tabs scroll on a phone"
                            className="flex-1 min-w-0 flex gap-1 px-3 md:px-5 overflow-x-auto min-h-11"
                        >
                            {tabs.map((id) => (
                                <button
                                    key={id}
                                    type="button"
                                    role="tab"
                                    aria-selected={id === active}
                                    onClick={() => pick(id)}
                                    className={`px-3 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                                        id === active
                                            ? 'border-gold text-ink-900'
                                            : 'border-transparent text-ink-500 hover:text-ink-800'
                                    }`}
                                >
                                    {READER_SECTION_TITLES[id]}
                                </button>
                            ))}
                        </div>
                        {single && pencil(single, 'w-11 h-11 mr-3 md:mr-5 shrink-0')}
                    </div>
                )
            }
        >
            {portraitSrc && (
                <aside className="hidden lg:flex flex-col gap-3 w-80 h-full shrink-0 px-6 py-8 pr-0">
                    <ReaderPortrait
                        src={portraitSrc}
                        name={name}
                        className="w-full min-h-0 aspect-[3/4] rounded-2xl shadow-sm"
                        onZoom={zoom}
                    />
                    {actions}
                </aside>
            )}
            <div
                ref={bodyRef}
                role="tabpanel"
                aria-label={active && READER_SECTION_TITLES[active]}
                className="flex-1 min-w-0 overflow-y-auto custom-scrollbar"
            >
                <div className="max-w-[40rem] mx-auto px-5 md:px-8 py-6 md:py-8 space-y-6">
                    {active === 'profile' && portraitSrc && (
                        <ReaderPortrait
                            src={portraitSrc}
                            name={name}
                            className="lg:hidden w-56 mx-auto aspect-[3/4] rounded-2xl shadow-sm"
                            onZoom={zoom}
                        />
                    )}
                    {parts.filter(isWhoTheyAre).map(textOf)}
                    {active === 'profile' && (
                        <ProfileFacts character={character} onEditInline={onEditInline} />
                    )}
                    {parts.filter((part) => !isWhoTheyAre(part)).map(textOf)}
                    {active === 'profile' && actions && (
                        <section className={portraitSrc ? 'lg:hidden' : ''}>
                            <h3 className="text-sm font-semibold text-ink-500 mb-2">Portrait</h3>
                            {actions}
                        </section>
                    )}
                    {active === 'story' && props.story && (
                        <CharacterInStoryPanel
                            character={character}
                            story={props.story}
                            onEdit={onEdit}
                            onNavigateView={props.onNavigateView}
                            onMark={props.onMark}
                        />
                    )}
                    {active === 'voice' && props.voice}
                </div>
            </div>
        </ReaderDialog>
    );
}

/** The short facts, each edited where it is read. */
function ProfileFacts({ character, onEditInline }: Pick<CharacterReaderProps, 'character' | 'onEditInline'>) {
    const aliases = (character.aliases || []).join(', ');
    const facts = [
        {
            field: 'corner_role',
            value: character.corner_role || '',
            shown: cornerRoleLabel(character.corner_role),
            options: CORNER_ROLE_OPTIONS
        },
        { field: 'aliases', value: aliases, shown: aliases, options: undefined }
    ] as const;
    const shown = facts.filter((fact) => fact.shown || onEditInline);
    if (shown.length === 0) return null;
    return (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 items-center text-sm">
            {shown.map(({ field, value, shown: text, options }) => (
                <div key={field} className="contents">
                    <dt className="font-semibold text-ink-500">{CHARACTER_LABELS[field]}</dt>
                    <dd className="min-w-0 flex items-center min-h-11 lg:min-h-8 text-ink-900">
                        {onEditInline ? (
                            <InlineChoiceField
                                label={CHARACTER_LABELS[field]}
                                value={value}
                                placeholder={field === 'aliases' ? 'No one else' : 'None'}
                                options={options}
                                allowCustom={!options}
                                allowEmpty
                                onCommit={(next) => onEditInline(field, next)}
                            />
                        ) : (
                            text
                        )}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
