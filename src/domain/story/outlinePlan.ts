/**
 * @module domain/story/outlinePlan
 * The plan of an act or a sequence, part by part: how each part reads, and how a form changes it.
 * The Outline and Scenes draw whatever is listed here, so a new planned field needs one entry in
 * `ACT_PLAN` or `SEQUENCE_PLAN`. Nothing here shows a stored code: threads, secrets and people are
 * named.
 */

import { OUTLINE_LABELS, THREAD_COST_LABEL } from '@/config/storyFieldLabels';
import type { Act, ActRelationshipShift, ActSetupPayoffItem, Sequence } from '@/types';
import { namedThreads, readablePlan, threadChoices, threadRefs, type NamedThread } from './planText';

export interface PlanNames {
    threads: NamedThread[];
    secrets: Array<{ id: string; title: string }>;
    people: Array<{ id: string; name: string }>;
}

export interface PlanFormField {
    key: string;
    label: string;
    type?: 'text' | 'textarea' | 'select';
    rows?: number;
    required?: boolean;
    defaultValue?: string;
    options?: Array<{ value: string; label: string }>;
}

/** One entry of a list, as it is read. */
export interface PlanEntry {
    heading: string;
    text: string;
    notes: Array<{ label: string; text: string }>;
}

export interface PlanTextPart<P> {
    kind: 'text';
    label: string;
    read: (plan: P) => string | undefined;
    /** What the editor opens with, where that is not the text itself. */
    draft?: (plan: P) => string;
    /** Takes the whole row, not half of it. */
    isWide?: boolean;
    change: (plan: P, text: string) => Partial<P>;
}

export interface PlanListPart<P> {
    kind: 'list';
    label: string;
    /** One entry, as its form is titled: "Edit setup or payoff". */
    noun: string;
    /** Undefined when the plan never had this list; an emptied one can be filled again. */
    read: (plan: P, names: PlanNames) => PlanEntry[] | undefined;
    fields: (plan: P, names: PlanNames, index?: number) => PlanFormField[];
    /** Saves a form. Without an index the entry is added. */
    change: (plan: P, values: Record<string, string>, index?: number) => Partial<P>;
    remove: (plan: P, index: number) => Partial<P>;
}

/** What the outline reads and changes of an act and of a sequence. */
export type PlannedAct = Partial<
    Pick<
        Act,
        | 'number'
        | 'title'
        | 'description'
        | 'act_mandate'
        | 'opposition_and_counterpressure'
        | 'world_building_developments'
        | 'knots'
        | 'setups_and_payoffs'
        | 'relationship_shifts'
        | 'act_end_handoff'
    >
>;
export type PlannedSequence = Partial<
    Pick<
        Sequence,
        | 'number'
        | 'title'
        | 'tactical_question'
        | 'dramatic_question'
        | 'description'
        | 'summary'
        | 'canonical_locations'
        | 'opposition_move'
        | 'four_corner_movement'
        | 'thread_storylines'
        | 'setups_and_payoffs'
        | 'relationship_shifts'
    >
>;

export type PlanPart<P> = PlanTextPart<P> | PlanListPart<P>;

type Choice = { value: string; label: string };
type Values = Record<string, string>;

const str = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const note = (label: string, value: unknown) => (str(value) ? [{ label, text: str(value) }] : []);

/**
 * A menu that opens on the stored value and offers it also when it is on no list any more, so that
 * saving a form changes only what was changed in it. `gone` is what such a value is called.
 */
const select = (
    key: string,
    label: string,
    choices: Choice[],
    value: string,
    gone = value
): PlanFormField => ({
    key,
    label,
    type: 'select',
    options: choices.some((choice) => choice.value === value)
        ? choices
        : [{ value, label: gone || 'Not set' }, ...choices],
    defaultValue: value
});

/** A menu of the story's threads. A new entry starts on the first one. */
const selectThread = (
    key: string,
    label: string,
    stored: string,
    names: PlanNames,
    isNew: boolean
): PlanFormField => {
    const { threads } = names;
    const value = stored || (isNew && threads[0]?.id) || '';
    return select(key, label, threadChoices(threads), value, namedThreads(value, threads));
};

const long = (key: string, label: string, value: unknown, required = false): PlanFormField => ({
    key,
    label,
    type: 'textarea',
    rows: required ? 4 : 2,
    required,
    defaultValue: str(value)
});

/** A list of the plan. `T` is what the story stores; outside this function it does not show. */
function listPart<P, T>(part: {
    label: string;
    noun: string;
    get: (plan: P) => T[] | undefined;
    set: (plan: P, items: T[]) => Partial<P>;
    show: (item: T, names: PlanNames) => PlanEntry;
    fields: (item: Partial<T>, names: PlanNames, isNew: boolean) => PlanFormField[];
    save: (values: Values, item: Partial<T>) => T;
}): PlanListPart<P> {
    const items = (plan: P): T[] => {
        const stored = part.get(plan);
        return Array.isArray(stored) ? stored : [];
    };
    return {
        kind: 'list',
        label: part.label,
        noun: part.noun,
        read: (plan, names) =>
            Array.isArray(part.get(plan)) ? items(plan).map((item) => part.show(item, names)) : undefined,
        fields: (plan, names, index) =>
            part.fields(index === undefined ? {} : (items(plan)[index] ?? {}), names, index === undefined),
        change: (plan, values, index) => {
            const next = [...items(plan)];
            const at = index ?? next.length;
            next[at] = part.save(values, next[at] ?? {});
            return part.set(plan, next);
        },
        remove: (plan, index) =>
            part.set(
                plan,
                items(plan).filter((_, i) => i !== index)
            )
    };
}

const textPart = <P>(
    label: string,
    key: keyof P & string,
    more: Partial<PlanTextPart<P>> = {}
): PlanTextPart<P> => ({
    kind: 'text',
    label,
    read: (plan) => plan[key] as string | undefined,
    change: (_, text) => ({ [key]: text }) as Partial<P>,
    ...more
});

const subjectName = (id: string, names: PlanNames): string =>
    names.secrets.find((secret) => secret.id === id)?.title ||
    names.threads.find((thread) => thread.id === id)?.name ||
    '';

const setups = <P extends { setups_and_payoffs?: ActSetupPayoffItem[] }>(): PlanListPart<P> =>
    listPart<P, ActSetupPayoffItem>({
        label: OUTLINE_LABELS.setups,
        noun: 'setup or payoff',
        get: (plan) => plan.setups_and_payoffs,
        set: (_, items) => ({ setups_and_payoffs: items }) as Partial<P>,
        show: (item, names) => {
            const subject = subjectName(str(item.target_id), names);
            const kind = item.kind === 'payoff' ? 'Payoff' : 'Setup';
            return {
                heading: subject ? `${kind}: ${subject}` : kind,
                text: str(item.detail),
                notes: [
                    ...note('What it looks like', item.benign_cover),
                    ...note('The surprise', item.expectation_vs_reality)
                ]
            };
        },
        fields: (item, names) => [
            select(
                'kind',
                'Kind',
                [
                    { value: 'plant', label: 'Setup' },
                    { value: 'payoff', label: 'Payoff' }
                ],
                item.kind || 'plant'
            ),
            select(
                'target_id',
                'About',
                [
                    { value: '', label: 'Nothing in particular' },
                    ...names.secrets.map(({ id, title }) => ({ value: id, label: title })),
                    ...threadChoices(names.threads)
                ],
                str(item.target_id),
                'No longer in the story'
            ),
            long('detail', 'What happens', item.detail, true),
            long('benign_cover', 'What it looks like', item.benign_cover),
            long('expectation_vs_reality', 'The surprise', item.expectation_vs_reality)
        ],
        save: (values, item) => ({
            ...item,
            kind: values.kind === 'payoff' ? 'payoff' : 'plant',
            target_id: values.target_id,
            detail: values.detail,
            benign_cover: values.benign_cover,
            expectation_vs_reality: values.expectation_vs_reality
        })
    });

/** The name of someone the planner may have written as an id. */
const personName = (who: unknown, names: PlanNames): string =>
    names.people.find(({ id }) => id === str(who))?.name || str(who);

const relationships = <P extends { relationship_shifts?: ActRelationshipShift[] }>(): PlanListPart<P> =>
    listPart<P, ActRelationshipShift>({
        label: OUTLINE_LABELS.relationships,
        noun: 'relationship',
        get: (plan) => plan.relationship_shifts,
        set: (_, items) => ({ relationship_shifts: items }) as Partial<P>,
        show: (item, names) => ({
            heading: [personName(item.from, names), personName(item.to, names)].filter(Boolean).join(' and '),
            text: str(item.target_dynamic),
            notes: note('What changes it', item.catalyst)
        }),
        fields: (item, names, isNew) => {
            const people = names.people.map(({ name }) => ({ value: name, label: name }));
            const who = (stored: unknown, at: number) =>
                personName(stored, names) || (isNew && people[at]?.value) || '';
            return [
                select('from', 'Who', people, who(item.from, 0)),
                select('to', 'With', people, who(item.to, 1)),
                long('target_dynamic', 'Where it stands after', item.target_dynamic, true),
                long('catalyst', 'What changes it', item.catalyst)
            ];
        },
        save: (values, item) => ({
            ...item,
            from: values.from,
            to: values.to,
            target_dynamic: values.target_dynamic,
            catalyst: values.catalyst
        })
    });

export const ACT_PLAN: ReadonlyArray<PlanPart<PlannedAct>> = [
    textPart(OUTLINE_LABELS.opposition, 'opposition_and_counterpressure'),
    textPart(OUTLINE_LABELS.world, 'world_building_developments'),
    listPart({
        label: OUTLINE_LABELS.collisions,
        noun: 'collision',
        get: (act) => act.knots,
        set: (_, knots) => ({ knots }),
        show: (knot, names) => ({
            heading: namedThreads(str(knot.threads_involved), names.threads, ' and '),
            text: str(knot.collision) || str(knot.description),
            notes: note('What it costs', str(knot.irreversible_cost) || knot.interaction)
        }),
        fields: (knot, names, isNew) => {
            const [first = '', second = ''] = threadRefs(knot.threads_involved, names.threads);
            return [
                selectThread('first', 'Thread', first, names, isNew),
                select(
                    'second',
                    'Collides with',
                    [{ value: '', label: 'No other thread' }, ...threadChoices(names.threads)],
                    second,
                    namedThreads(second, names.threads)
                ),
                long('collision', 'What happens', str(knot.collision) || knot.description, true),
                long('irreversible_cost', 'What it costs', str(knot.irreversible_cost) || knot.interaction)
            ];
        },
        // A form names two threads; a collision of three keeps its third.
        save: (values, knot) => ({
            threads_involved: [
                ...new Set([values.first, values.second, ...threadRefs(knot.threads_involved, []).slice(2)])
            ]
                .filter(Boolean)
                .join(', '),
            collision: values.collision,
            irreversible_cost: values.irreversible_cost
        })
    }),
    setups(),
    relationships(),
    {
        kind: 'text',
        label: OUTLINE_LABELS.noReturn,
        isWide: true,
        read: (act) => act.act_end_handoff?.point_of_no_return,
        change: (act, text) => ({
            act_end_handoff: {
                point_of_no_return: text,
                thread_positions: act.act_end_handoff?.thread_positions || []
            }
        })
    },
    listPart({
        label: OUTLINE_LABELS.threadsAtEnd,
        noun: 'thread',
        get: (act) => act.act_end_handoff?.thread_positions,
        set: (act, thread_positions) => ({
            act_end_handoff: {
                point_of_no_return: act.act_end_handoff?.point_of_no_return || '',
                thread_positions
            }
        }),
        show: (position, names) => ({
            heading: namedThreads(str(position.thread_id), names.threads),
            text: str(position.state),
            notes: []
        }),
        fields: (position, names, isNew) => [
            selectThread('thread_id', 'Thread', str(position.thread_id), names, isNew),
            long('state', 'Where it ends up', position.state, true)
        ],
        save: (values) => ({ thread_id: values.thread_id, state: values.state })
    })
];

const places = (sequence: PlannedSequence): string[] =>
    (Array.isArray(sequence.canonical_locations) ? sequence.canonical_locations : [])
        .map(str)
        .filter(Boolean);

export const SEQUENCE_PLAN: ReadonlyArray<PlanPart<PlannedSequence>> = [
    textPart(OUTLINE_LABELS.places, 'canonical_locations', {
        read: (sequence) => (sequence.canonical_locations ? places(sequence).join(' · ') : undefined),
        draft: (sequence) => places(sequence).join('\n'),
        change: (_, text) => ({ canonical_locations: text.split('\n').map(str).filter(Boolean) })
    }),
    textPart(OUTLINE_LABELS.opposition, 'opposition_move'),
    textPart(OUTLINE_LABELS.test, 'four_corner_movement', { isWide: true }),
    listPart({
        label: OUTLINE_LABELS.threads,
        noun: 'thread',
        get: (sequence) => sequence.thread_storylines,
        set: (_, thread_storylines) => ({ thread_storylines }),
        show: (storyline, names) => ({
            heading: namedThreads(str(storyline.thread_id), names.threads),
            text: str(storyline.storyline_advancement),
            notes: note(THREAD_COST_LABEL, storyline.weaving_interaction)
        }),
        fields: (storyline, names, isNew) => [
            selectThread('thread_id', 'Thread', str(storyline.thread_id), names, isNew),
            long('storyline_advancement', 'What happens', storyline.storyline_advancement, true),
            long('weaving_interaction', THREAD_COST_LABEL, storyline.weaving_interaction)
        ],
        save: (values) => ({
            thread_id: values.thread_id,
            storyline_advancement: values.storyline_advancement,
            weaving_interaction: values.weaving_interaction
        })
    }),
    setups(),
    relationships()
];

const editedText = (text: string, names: PlanNames): PlanFormField => ({
    ...long('description', OUTLINE_LABELS.description, readablePlan(text, names.threads)),
    rows: 10
});

/** The form behind an act's one pencil: its title and its text. */
export const actFields = (act: PlannedAct, names: PlanNames): PlanFormField[] => [
    { key: 'title', label: OUTLINE_LABELS.title, required: true, defaultValue: str(act.title) },
    editedText(actText(act), names)
];

export const actChange = (values: Values): PlannedAct => ({
    title: str(values.title),
    description: str(values.description),
    act_mandate: str(values.description)
});

export const actText = (act: PlannedAct): string => str(act.description) || str(act.act_mandate);

/** The form behind a sequence's one pencil: what the card itself shows. */
export function sequenceFields(sequence: PlannedSequence, names: PlanNames): PlanFormField[] {
    return [
        {
            key: 'title',
            label: OUTLINE_LABELS.title,
            required: true,
            defaultValue: str(sequence.title)
        },
        long('question', OUTLINE_LABELS.question, sequenceQuestion(sequence)),
        editedText(sequenceText(sequence), names)
    ];
}

export function sequenceChange(values: Values): PlannedSequence {
    return {
        title: str(values.title),
        tactical_question: str(values.question),
        dramatic_question: str(values.question),
        description: str(values.description),
        summary: str(values.description)
    };
}

export const sequenceQuestion = (sequence: PlannedSequence): string =>
    str(sequence.tactical_question) || str(sequence.dramatic_question);

export const sequenceText = (sequence: PlannedSequence): string =>
    str(sequence.description) || str(sequence.summary);

/** The parts this plan has, as the one line a folded plan shows; '' when it has none. */
export function plannedParts<P>(parts: ReadonlyArray<PlanPart<P>>, plan: P, names: PlanNames): string {
    const line = parts
        .filter((part) =>
            part.kind === 'text' ? Boolean(str(part.read(plan))) : Boolean(part.read(plan, names)?.length)
        )
        .map((part) => part.label)
        .join(', ')
        .toLowerCase();
    return line.charAt(0).toUpperCase() + line.slice(1);
}

/** Who and what a plan can name. */
export function planNamesOf(story: { threads?: unknown; secret_vault?: unknown; cast?: unknown }): PlanNames {
    const list = (value: unknown) => (Array.isArray(value) ? (value as Array<Record<string, unknown>>) : []);
    return {
        threads: list(story.threads)
            .filter((thread) => thread?.id && thread.name)
            .map((thread) => ({ id: String(thread.id), name: String(thread.name) })),
        secrets: list(story.secret_vault)
            .filter((secret) => secret?.id && secret.title)
            .map((secret) => ({ id: String(secret.id), title: String(secret.title) })),
        people: list(story.cast)
            .filter((person) => str(person?.name))
            .map((person) => ({ id: String(person.id || person.name), name: str(person.name) }))
    };
}
