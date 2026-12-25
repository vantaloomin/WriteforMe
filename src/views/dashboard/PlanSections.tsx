/**
 * @module views/dashboard/PlanSections
 * The plan of the book on the Overview: story arc, genre, tone, prose style, threads and character arcs. Every part is a `PlanField`; the names are in `config/storyFieldLabels`.
 */

import { FoldedSection } from '@/components';
import { cornerRoleLabel } from '@/config/castPresets';
import {
    CHARACTER_ARC_LABELS,
    GENRE_LABELS,
    PROSE_STYLE_LABELS,
    STORY_ARC_LABELS,
    THREAD_COST_LABEL,
    TONE_LABELS
} from '@/config/storyFieldLabels';
import {
    lengthPlanSentence,
    narrationSummary,
    parseStructuredGenre,
    parseStructuredStyle,
    parseStructuredTone,
    resolveCharacter
} from '@/domain/story';
import type { Story } from '@/types';
import { NarrationPicker } from './NarrationPicker';
import { PLAN_GRID, PlanField } from './PlanField';
import type { DashboardCharacterArc, DashboardThreadItem, DashboardViewProps } from './dashboardTypes';

type SectionProps = Pick<DashboardViewProps, 'story' | 'setStory' | 'openEditModal'>;

const entries = <T extends object>(labels: T) => Object.entries(labels) as Array<[keyof T & string, string]>;

/** The parts of the arc that are read side by side; the rest take the whole row. */
const PAIRED = new Set(['starting_value_state', 'ending_value_state', 'counterforce_engine', 'foundational_payoffs']);

export function StoryArcSection({
    story,
    setStory,
    openEditModal,
    loading,
    initializingStoryId,
    generateStoryArc
}: SectionProps & Pick<DashboardViewProps, 'loading' | 'initializingStoryId' | 'generateStoryArc'>) {
    const isPlanned = Boolean(
        story.core_thematic_argument || story.starting_value_state || story.character_arcs?.length
    );
    const isStarting = initializingStoryId === story.id;
    return (
        <FoldedSection title="Story arc" summary={story.core_thematic_argument || story.heart_of_the_dilemma || 'Not planned yet'}>
            <div className={PLAN_GRID}>
                {entries(STORY_ARC_LABELS).map(([key, label]) => (
                    <PlanField
                        key={key}
                        label={label}
                        text={story[key]}
                        isWide={!PAIRED.has(key)}
                        openEditModal={openEditModal}
                        onSave={(text) => setStory((prev) => ({ ...prev, [key]: text }))}
                    />
                ))}
            </div>
            {isStarting && !isPlanned ? (
                <p className="text-sm text-ink-500">Planned once the cast is ready</p>
            ) : (
                <button
                    type="button"
                    onClick={() => generateStoryArc()}
                    disabled={loading}
                    className={`min-h-11 md:min-h-0 px-4 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50 ${
                        isPlanned
                            ? 'border border-edge-strong bg-surface hover:bg-wash text-ink-800'
                            : 'bg-btn hover:bg-btn-hover text-btn-ink'
                    }`}
                >
                    {isPlanned ? 'Plan the arc again' : 'Plan the story arc'}
                </button>
            )}
        </FoldedSection>
    );
}

type StyleSectionProps = SectionProps & Pick<DashboardViewProps, 'isInspectorMode'>;

/** Genre, tone and prose style: what a new story is given once, and every scene is written by. */
export function StyleSections({ story, setStory, isInspectorMode, openEditModal }: StyleSectionProps) {
    const { style } = story;
    const genre = parseStructuredGenre(style?.genre, style);
    const tone = parseStructuredTone(style?.mood, style);
    const prose = parseStructuredStyle(style?.writing_guide, style);
    const length = lengthPlanSentence(story as unknown as Partial<Story> & Record<string, unknown>);
    const tier = isInspectorMode ? ' (Tier 0.1)' : '';

    /** `mirrors` are older fields that hold the same text. */
    const field = (label: string, text: string, key: string, mirrors: string[] = []) => (
        <PlanField
            key={key}
            label={label}
            text={text}
            isWide
            openEditModal={openEditModal}
            onSave={(next) =>
                setStory((prev) => ({
                    ...prev,
                    style: { ...prev.style, ...Object.fromEntries([key, ...mirrors].map((name) => [name, next])) }
                }))
            }
        />
    );

    return (
        <>
            <FoldedSection title={`Genre${tier}`} summary={genre.primaryEngine || style?.genre || undefined}>
                <div className={PLAN_GRID}>
                    {field(GENRE_LABELS.primary_engine, genre.primaryEngine || style?.genre || 'Fiction', 'primary_engine', ['genre'])}
                    {field(GENRE_LABELS.tropes_played_straight, genre.playedStraight, 'tropes_played_straight')}
                    {field(GENRE_LABELS.tropes_subverted, genre.ruthlesslySubverted, 'tropes_subverted')}
                    {field(GENRE_LABELS.boundaries, genre.boundaries, 'boundaries')}
                </div>
            </FoldedSection>

            <FoldedSection title={`Tone${tier}`} summary={tone.authorialTriangulation || style?.mood || undefined}>
                <div className={PLAN_GRID}>
                    {field(
                        TONE_LABELS.authorial_triangulation,
                        tone.authorialTriangulation || style?.mood || 'Dramatic',
                        'authorial_triangulation',
                        ['mood']
                    )}
                    {field(TONE_LABELS.sensory_directive, tone.sensoryDirective, 'sensory_directive')}
                </div>
            </FoldedSection>

            <FoldedSection title={`Prose style${tier}`} summary={narrationSummary(style)}>
                <NarrationPicker
                    style={style}
                    onChange={(change) => setStory((prev) => ({ ...prev, style: { ...prev.style, ...change } }))}
                />
                <div className={PLAN_GRID}>
                    {field(PROSE_STYLE_LABELS.focalizer_bias, prose.focalizerBias, 'focalizer_bias')}
                    {field(PROSE_STYLE_LABELS.thematic_lexicon, prose.thematicLexicon, 'thematic_lexicon', ['writing_guide'])}
                    {field(PROSE_STYLE_LABELS.syntactic_rhythm, prose.syntacticRhythm, 'syntactic_rhythm')}
                    {field(PROSE_STYLE_LABELS.anti_patterns, prose.antiPatterns, 'anti_patterns')}
                </div>
                <p className="text-sm text-ink-700">{length}</p>
            </FoldedSection>
        </>
    );
}

export function ThreadSections({
    story,
    setStory,
    isInspectorMode,
    openEditModal
}: StyleSectionProps) {
    const threads = story.threads || [];
    const arcs = story.character_arcs || [];

    const saveThread = (index: number, change: Partial<DashboardThreadItem>) =>
        setStory((prev) => ({
            ...prev,
            threads: (prev.threads || []).map((thread, i) => (i === index ? { ...thread, ...change } : thread))
        }));
    const saveArc = (index: number, change: Partial<DashboardCharacterArc>) =>
        setStory((prev) => ({
            ...prev,
            character_arcs: (prev.character_arcs || []).map((arc, i) => (i === index ? { ...arc, ...change } : arc))
        }));
    const personOf = (arc: DashboardCharacterArc, index: number) => {
        const cast = story.cast || [];
        return resolveCharacter(arc.char_id || '', cast as unknown as Parameters<typeof resolveCharacter>[1]) || cast[index];
    };

    return (
        <>
            <FoldedSection title="Threads" summary={threads.map((thread) => thread.name).join(', ') || 'None yet'}>
                {threads.length === 0 ? (
                    <p className="text-sm text-ink-500">Planned with the story arc</p>
                ) : (
                    <ul className="divide-y divide-edge">
                        {threads.map((thread, index) => (
                            <li key={thread.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                                <PlanField
                                    label={thread.name}
                                    note={isInspectorMode ? thread.id : ''}
                                    text={thread.description}
                                    isHeading
                                    openEditModal={openEditModal}
                                    onSave={(description) => saveThread(index, { description })}
                                />
                                <PlanField
                                    label={THREAD_COST_LABEL}
                                    about={thread.name}
                                    text={thread.collision_tradeoff}
                                    openEditModal={openEditModal}
                                    onSave={(collision_tradeoff) => saveThread(index, { collision_tradeoff })}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </FoldedSection>

            <FoldedSection
                title={isInspectorMode ? 'Character arcs (Tier 1.1)' : 'Character arcs'}
                summary={arcs.map((arc, index) => personOf(arc, index)?.name || arc.char_id).filter(Boolean).join(', ') || 'Not planned yet'}
            >
                {arcs.length === 0 ? (
                    <p className="text-sm text-ink-500">Planned with the story arc</p>
                ) : (
                    <ul className="divide-y divide-edge">
                        {arcs.map((arc, index) => {
                            const person = personOf(arc, index);
                            const name = person?.name || arc.char_id || `Character ${index + 1}`;
                            const part = [person?.role, cornerRoleLabel(arc.corner_role || person?.corner_role)];
                            return (
                                <li key={`${arc.char_id}-${index}`} className="py-5 first:pt-0 last:pb-0 space-y-4">
                                    <PlanField
                                        label={name}
                                        note={[...new Set(part.filter(Boolean))].join(' · ')}
                                        text={arc.description}
                                        isHeading
                                        openEditModal={openEditModal}
                                        onSave={(description) => saveArc(index, { description })}
                                    />
                                    <div className={PLAN_GRID}>
                                        {entries(CHARACTER_ARC_LABELS).map(([key, label]) => (
                                            <PlanField
                                                key={key}
                                                label={label}
                                                about={name}
                                                text={arc[key]}
                                                openEditModal={openEditModal}
                                                onSave={(text) => saveArc(index, { [key]: text })}
                                            />
                                        ))}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </FoldedSection>
        </>
    );
}
