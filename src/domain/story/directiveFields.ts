/**
 * @module domain/story/directiveFields
 * What a requested change can touch, per kind of change: the field, the name the author knows it
 * by, and how it is edited. The plan's before/after list and its editor both read this, so a
 * field cannot be changed without being shown. Keys are the ones the planner sends in `details`.
 */

import { CHARACTER_ARC_LABELS, STORY_ARC_LABELS } from '@/config/storyFieldLabels';

export type DirectiveFieldKind =
    /** One line. */
    | 'line'
    /** Several lines. The default. */
    | 'text'
    /** One of `options`. */
    | 'choice'
    /** A narrative lens. */
    | 'lens'
    /** One name from the cast. */
    | 'name'
    /** Names from the cast, separated by commas. */
    | 'names'
    /** Where a new or moved item goes, counted within its sequence or act. */
    | 'place'
    /** Find-and-replace pairs in the written text. */
    | 'edits'
    /** One that is already in the story, picked from a list. */
    | 'castMember'
    | 'thread'
    | 'secret'
    | 'topic'
    | 'claim';

export interface DirectiveField {
    key: string;
    label: string;
    kind?: DirectiveFieldKind;
    options?: ReadonlyArray<readonly [value: string, label: string]>;
    /** Says what to do, and is not itself put into the story: shown as is, not as added text. */
    isAsk?: boolean;
    /** The step ignores this field when it is empty, so emptying it changes nothing. */
    keepsWhenEmpty?: boolean;
    /** Names what is changed; the change's title already says it. */
    isTarget?: boolean;
    /** Kept on the change itself, not in its `details`. */
    isOnAction?: boolean;
}

const line = (key: string, label: string, more: Partial<DirectiveField> = {}): DirectiveField => ({
    key,
    label,
    kind: 'line',
    ...more
});
const text = (key: string, label: string, more: Partial<DirectiveField> = {}): DirectiveField => ({
    key,
    label,
    ...more
});

const CAST_TARGET = line('target_character_id', 'Character', { kind: 'castMember', isTarget: true, isOnAction: true });
const THREAD_TARGET = line('thread_id', 'Thread', { kind: 'thread', isTarget: true });

const CHARACTER_FIELDS: DirectiveField[] = [
    line('name', 'Name', { keepsWhenEmpty: true }),
    line('role', 'Role', { keepsWhenEmpty: true }),
    text('core_desire', 'Core yearning & motivation'),
    text('core_flaw', 'Safety habit / core flaw'),
    line('corner_role', 'Four-corner role', { keepsWhenEmpty: true }),
    line('aliases', 'Known as / aliases'),
    text('vocal_cadence', 'Vocal cadence & speech', { keepsWhenEmpty: true }),
    text('why_it_makes_sense', 'Why it makes sense'),
    text('what_it_costs_them', 'What it costs them'),
    text('way_of_living', 'Way of living'),
    text('why_it_is_appealing', 'Why it pulls protagonist'),
    text('shared_outlook', 'Shared outlook'),
    text('the_hidden_trap', 'The hidden trap'),
    text('how_they_ended_up', 'How they ended up'),
    text('human_sympathy', 'Human sympathy'),
    text('the_wake_up_call', 'The wake-up call'),
    text('deep_profile', 'Interview')
];

const THREAD_FIELDS: DirectiveField[] = [line('name', 'Name'), text('description', 'Description')];

const SECRET_FIELDS: DirectiveField[] = [
    line('title', 'Title', { keepsWhenEmpty: true }),
    text('truth', 'Truth'),
    text('public_cover_story', 'What people believe'),
    line('known_by', 'Known by', { kind: 'names' }),
    line('concealed_from', 'Hidden from', { kind: 'names' }),
    line('category', 'Kind', {
        kind: 'choice',
        options: [
            ['plot_mystery', 'Plot mystery'],
            ['dramatic_irony', 'Dramatic irony'],
            ['character_concealment', 'A character hides it'],
            ['red_herring', 'Red herring']
        ]
    }),
    line('reveal_target_act', 'Revealed in act', { keepsWhenEmpty: true }),
    line('reveal_target_sequence', 'Revealed in sequence', { keepsWhenEmpty: true })
];

const SEQUENCE_FIELDS: DirectiveField[] = [
    line('title', 'Title', { keepsWhenEmpty: true }),
    text('description', 'Description'),
    line('sequence_function', 'Function'),
    text('dramatic_question', 'Tactical question'),
    text('sequence_objective', 'Objective'),
    text('starting_state', 'Opening state'),
    text('four_corner_movement', 'Four-corner dialectic'),
    text('next_sequence_boundary_guard', 'Left for the next sequence')
];

const SCENE_FIELDS: DirectiveField[] = [
    line('title', 'Title', { keepsWhenEmpty: true }),
    text('scene_events', 'Scene events'),
    line('pov_character', 'POV character', { kind: 'name' }),
    line('setting', 'Setting'),
    line('characters_present', 'Characters', { kind: 'names' }),
    text('objective', 'Objective'),
    line('scene_type', 'Scene type', {
        kind: 'choice',
        keepsWhenEmpty: true,
        options: [
            ['PROACTIVE', 'Proactive scene'],
            ['REACTIVE', 'Reactive sequel']
        ]
    }),
    line('dominant_narrative_mode', 'Lens', { kind: 'lens', keepsWhenEmpty: true }),
    text('surface_activity', 'Activity'),
    text('the_hinge_moment', 'Hinge moment'),
    line('value_shift', 'Value shift'),
    text('exit_hook', 'Exit hook'),
    text('main_character_heart', 'POV inner tension'),
    text('other_character_heart', 'Counterpart inner tension'),
    text('atmospheric_overview', 'Atmosphere'),
    line('modality_hand', 'Scene dynamics'),
    text('transition_jump', 'Jump'),
    text('entrance_conditions', 'Opening state'),
    text('exit_conditions', 'Closing state'),
    text('micro_conflict_and_tactic', 'Immediate friction'),
    text('sensory_palette', 'Sensory palette'),
    text('scene_pacing_tempo', 'Pacing'),
    text('character_voice_directives', 'Character voices'),
    line('epistemic_friction_level', 'Secret tension', {
        kind: 'choice',
        options: [
            ['LOW', 'Low'],
            ['MODERATE', 'Moderate'],
            ['HIGH', 'High']
        ]
    }),
    text('plot_commitments', 'Plot commitments')
];

const TEXT_EDIT_FIELDS: DirectiveField[] = [
    text('instructions', 'Instructions', { isAsk: true }),
    text('line_edits', 'Edits', { kind: 'edits' })
];

export const DIRECTIVE_FIELDS: Record<string, DirectiveField[]> = {
    MODIFY_STORY_METADATA: [
        line('title', 'Title'),
        text('concept', 'Concept'),
        text('author_note', "Author's note"),
        line('genre', 'Genre'),
        line('mood', 'Mood'),
        line('themes', 'Themes'),
        text('heart_of_the_dilemma', STORY_ARC_LABELS.heart_of_the_dilemma),
        text('status_quo', 'Status quo'),
        text('inciting_incident', STORY_ARC_LABELS.inciting_incident),
        text('core_thematic_argument', STORY_ARC_LABELS.core_thematic_argument),
        text('starting_value_state', STORY_ARC_LABELS.starting_value_state),
        text('ending_value_state', STORY_ARC_LABELS.ending_value_state),
        text('major_surprises_and_twists', STORY_ARC_LABELS.major_surprises_and_twists),
        text('writing_guide', 'Writing guide'),
        text('synthesized_authorial_persona', 'Authorial persona'),
        text('genre_pacing_and_dialogue_rules', 'Pacing & dialogue rules'),
        text('strict_anti_patterns', 'What to avoid')
    ],
    ADD_CHARACTER: CHARACTER_FIELDS,
    MODIFY_CHARACTER: [CAST_TARGET, ...CHARACTER_FIELDS],
    DELETE_CHARACTER: [CAST_TARGET],
    MODIFY_RELATIONSHIP: [
        line('from_name', 'Who', { kind: 'name', isTarget: true }),
        line('to_name', 'About', { kind: 'name', isTarget: true }),
        text('current', 'Feeling now'),
        text('hidden_tension', 'Hidden tension'),
        line('trust_level', 'Trust (1 to 10)', { keepsWhenEmpty: true })
    ],
    MODIFY_CHARACTER_ARC: [
        line('char_id', 'Character', { kind: 'name', isTarget: true }),
        text('description', 'Arc'),
        text('lie_believed', CHARACTER_ARC_LABELS.lie_believed),
        text('truth_needed', CHARACTER_ARC_LABELS.truth_needed),
        text('arc_catalyst', CHARACTER_ARC_LABELS.arc_catalyst),
        text('web_pressure', CHARACTER_ARC_LABELS.web_pressure),
        line('corner_role', 'Four-corner role')
    ],
    ADD_THREAD: THREAD_FIELDS,
    MODIFY_THREAD: [THREAD_TARGET, ...THREAD_FIELDS],
    DELETE_THREAD: [THREAD_TARGET],
    ADD_SECRET: SECRET_FIELDS,
    MODIFY_SECRET: [line('secret_id', 'Secret', { kind: 'secret', isTarget: true }), ...SECRET_FIELDS],
    ADD_LORE: [line('topic', 'Topic', { isTarget: true }), text('detail', 'What is true')],
    MODIFY_LORE: [
        line('topic', 'Topic', { kind: 'topic', isTarget: true }),
        text('detail', 'What is true')
    ],
    ADD_CONTINUITY_FACT: [
        line('key', 'What', { isTarget: true }),
        text('value', 'Fact'),
        line('entity_name', 'Character', { kind: 'name' })
    ],
    ADD_PROPOSITION: [
        text('claim_text', 'Claim'),
        line('objective_truth', 'In the story it is', {
            kind: 'choice',
            options: [
                ['TRUE', 'True'],
                ['FALSE', 'False'],
                ['UNRESOLVED', 'Undecided']
            ]
        }),
        line('subject_id', 'About'),
        line('predicate', 'Relation'),
        line('object_id', 'To'),
        line('world_valid_from', 'From scene'),
        line('world_valid_to', 'Until scene')
    ],
    MODIFY_EPISTEMIC_BELIEF: [
        line('holder_id', 'Who', { kind: 'name', isTarget: true }),
        text('proposition_id', 'Claim', { kind: 'claim', isAsk: true }),
        line('stance', 'Belief', {
            kind: 'choice',
            options: [
                ['BELIEVES_TRUE', 'Believes it'],
                ['SUSPECTS_TRUE', 'Suspects it'],
                ['DOUBTS', 'Doubts it'],
                ['BELIEVES_FALSE', 'Thinks it is false'],
                ['UNAWARE', 'Does not know of it']
            ]
        }),
        line('confidence', 'How sure (0 to 1)'),
        line('target_scene', 'From scene'),
        line('told_by', 'Told by', { kind: 'name' })
    ],
    MODIFY_ACT: [
        line('title', 'Title', { keepsWhenEmpty: true }),
        text('act_mandate', 'Description'),
        text('core_tension', 'Core tension'),
        text('thematic_reversal', 'Thematic reversal'),
        text('world_building_developments', 'World developments'),
        text('opposition_and_counterpressure', 'Opposition & counter-pressure'),
        text('point_of_no_return', 'Point of no return')
    ],
    PERSIST_FUTURE_MANDATE: [
        text('mandate_text', 'Note'),
        line('mandate_label', 'Heading'),
        line('target_scope', 'Kept with', {
            kind: 'choice',
            isTarget: true,
            options: [
                ['sequence', 'The sequence'],
                ['act', 'The act'],
                ['story_author_note', "The Author's Note"]
            ]
        })
    ],
    MODIFY_SEQUENCE: [
        ...SEQUENCE_FIELDS,
        text('sequence_climax', 'Climax'),
        text('ending_hook', 'Ending hook'),
        line('threads_advanced', 'Threads'),
        line('characters_in_focus', 'Characters in focus', { kind: 'names' })
    ],
    ADD_SEQUENCE: [line('insert_at_idx', 'Place', { kind: 'place' }), ...SEQUENCE_FIELDS],
    DELETE_SEQUENCE: [],
    MODIFY_SCENE: SCENE_FIELDS,
    ADD_SCENE: [line('insert_at_idx', 'Place', { kind: 'place' }), ...SCENE_FIELDS],
    DELETE_SCENE: [],
    MOVE_SCENE: [line('to_idx', 'Place', { kind: 'place' })],
    SURGICAL_PATCH_PROSE: TEXT_EDIT_FIELDS,
    LINE_EDIT_PROSE: [text('line_edits', 'Edits', { kind: 'edits' })],
    REWRITE_PROSE: [
        text('instructions', 'Instructions', { isAsk: true }),
        line('mode_override', 'Lens', { kind: 'lens', keepsWhenEmpty: true })
    ]
};

export function directiveFieldsFor(actionType: string | undefined): DirectiveField[] {
    return DIRECTIVE_FIELDS[actionType || ''] || [];
}
