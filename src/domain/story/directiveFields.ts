/**
 * @module domain/story/directiveFields
 * What a requested change can touch, per kind of change: the field, the name the author knows it
 * by, and how it is edited. The plan's before/after list and its editor both read this, so a
 * field cannot be changed without being shown. Keys are the ones the planner sends in `details`.
 */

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
    text('core_desire', 'Core Yearning & Motivation'),
    text('core_flaw', 'Safety Habit / Core Flaw'),
    line('corner_role', 'Four-Corner Role', { keepsWhenEmpty: true }),
    line('aliases', 'Known As / Aliases'),
    text('vocal_cadence', 'Vocal Cadence & Speech', { keepsWhenEmpty: true }),
    text('why_it_makes_sense', 'Why It Makes Sense'),
    text('what_it_costs_them', 'What It Costs Them'),
    text('way_of_living', 'Way of Living'),
    text('why_it_is_appealing', 'Why It Pulls Protagonist'),
    text('shared_outlook', 'Shared Outlook'),
    text('the_hidden_trap', 'The Hidden Trap'),
    text('how_they_ended_up', 'How They Ended Up'),
    text('human_sympathy', 'Human Sympathy'),
    text('the_wake_up_call', 'The Wake-Up Call'),
    text('deep_profile', 'Interview')
];

const THREAD_FIELDS: DirectiveField[] = [line('name', 'Name'), text('description', 'Description')];

const SECRET_FIELDS: DirectiveField[] = [
    line('title', 'Title', { keepsWhenEmpty: true }),
    text('truth', 'Truth'),
    text('public_cover_story', 'What People Believe'),
    line('known_by', 'Known By', { kind: 'names' }),
    line('concealed_from', 'Hidden From', { kind: 'names' }),
    line('category', 'Kind', {
        kind: 'choice',
        options: [
            ['plot_mystery', 'Plot mystery'],
            ['dramatic_irony', 'Dramatic irony'],
            ['character_concealment', 'A character hides it'],
            ['red_herring', 'Red herring']
        ]
    }),
    line('reveal_target_act', 'Revealed in Act', { keepsWhenEmpty: true }),
    line('reveal_target_sequence', 'Revealed in Sequence', { keepsWhenEmpty: true })
];

const SEQUENCE_FIELDS: DirectiveField[] = [
    line('title', 'Title', { keepsWhenEmpty: true }),
    text('description', 'Description'),
    line('sequence_function', 'Function'),
    text('dramatic_question', 'Tactical Question'),
    text('sequence_objective', 'Objective'),
    text('starting_state', 'Opening State'),
    text('four_corner_movement', 'Four-Corner Dialectic'),
    text('next_sequence_boundary_guard', 'Left for the Next Sequence')
];

const SCENE_FIELDS: DirectiveField[] = [
    line('title', 'Title', { keepsWhenEmpty: true }),
    text('scene_events', 'Scene Events'),
    line('pov_character', 'POV Character', { kind: 'name' }),
    line('setting', 'Setting'),
    line('characters_present', 'Characters', { kind: 'names' }),
    text('objective', 'Objective'),
    line('scene_type', 'Scene Type', {
        kind: 'choice',
        keepsWhenEmpty: true,
        options: [
            ['PROACTIVE', 'Proactive Scene'],
            ['REACTIVE', 'Reactive Sequel']
        ]
    }),
    line('dominant_narrative_mode', 'Lens', { kind: 'lens', keepsWhenEmpty: true }),
    text('surface_activity', 'Activity'),
    text('the_hinge_moment', 'Hinge Moment'),
    line('value_shift', 'Value Shift'),
    text('exit_hook', 'Exit Hook'),
    text('main_character_heart', 'POV Inner Tension'),
    text('other_character_heart', 'Counterpart Inner Tension'),
    text('atmospheric_overview', 'Atmosphere'),
    line('modality_hand', 'Scene Dynamics'),
    text('transition_jump', 'Jump'),
    text('entrance_conditions', 'Opening State'),
    text('exit_conditions', 'Closing State'),
    text('micro_conflict_and_tactic', 'Immediate Friction'),
    text('sensory_palette', 'Sensory Palette'),
    text('scene_pacing_tempo', 'Pacing'),
    text('character_voice_directives', 'Character Voices'),
    line('epistemic_friction_level', 'Secret Tension', {
        kind: 'choice',
        options: [
            ['LOW', 'Low'],
            ['MODERATE', 'Moderate'],
            ['HIGH', 'High']
        ]
    }),
    text('plot_commitments', 'Plot Commitments')
];

const TEXT_EDIT_FIELDS: DirectiveField[] = [
    text('instructions', 'Instructions', { isAsk: true }),
    text('line_edits', 'Edits', { kind: 'edits' })
];

export const DIRECTIVE_FIELDS: Record<string, DirectiveField[]> = {
    MODIFY_STORY_METADATA: [
        line('title', 'Title'),
        text('concept', 'Concept'),
        text('author_note', "Author's Note"),
        line('genre', 'Genre'),
        line('mood', 'Mood'),
        line('themes', 'Themes'),
        text('heart_of_the_dilemma', 'Central Human Dilemma'),
        text('status_quo', 'Status Quo'),
        text('inciting_incident', 'Inciting Incident'),
        text('core_thematic_argument', 'Core Thematic Argument'),
        text('starting_value_state', 'Starting Value State'),
        text('ending_value_state', 'Ending Value State'),
        text('major_surprises_and_twists', 'Surprises & Twists'),
        text('writing_guide', 'Writing Guide'),
        text('synthesized_authorial_persona', 'Authorial Persona'),
        text('genre_pacing_and_dialogue_rules', 'Pacing & Dialogue Rules'),
        text('strict_anti_patterns', 'What to Avoid')
    ],
    ADD_CHARACTER: CHARACTER_FIELDS,
    MODIFY_CHARACTER: [CAST_TARGET, ...CHARACTER_FIELDS],
    DELETE_CHARACTER: [CAST_TARGET],
    MODIFY_RELATIONSHIP: [
        line('from_name', 'Who', { kind: 'name', isTarget: true }),
        line('to_name', 'About', { kind: 'name', isTarget: true }),
        text('current', 'Feeling Now'),
        text('hidden_tension', 'Hidden Tension'),
        line('trust_level', 'Trust (1 to 10)', { keepsWhenEmpty: true })
    ],
    MODIFY_CHARACTER_ARC: [
        line('char_id', 'Character', { kind: 'name', isTarget: true }),
        text('description', 'Arc'),
        text('lie_believed', 'Safety Habit / Lie'),
        text('truth_needed', 'Realization / Truth'),
        text('arc_catalyst', 'Catalyst'),
        text('web_pressure', 'Pressure From Others'),
        line('corner_role', 'Four-Corner Role')
    ],
    ADD_THREAD: THREAD_FIELDS,
    MODIFY_THREAD: [THREAD_TARGET, ...THREAD_FIELDS],
    DELETE_THREAD: [THREAD_TARGET],
    ADD_SECRET: SECRET_FIELDS,
    MODIFY_SECRET: [line('secret_id', 'Secret', { kind: 'secret', isTarget: true }), ...SECRET_FIELDS],
    ADD_LORE: [line('topic', 'Topic', { isTarget: true }), text('detail', 'What Is True')],
    MODIFY_LORE: [
        line('topic', 'Topic', { kind: 'topic', isTarget: true }),
        text('detail', 'What Is True')
    ],
    ADD_CONTINUITY_FACT: [
        line('key', 'What', { isTarget: true }),
        text('value', 'Fact'),
        line('entity_name', 'Character', { kind: 'name' })
    ],
    ADD_PROPOSITION: [
        text('claim_text', 'Claim'),
        line('objective_truth', 'In the Story It Is', {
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
        line('world_valid_from', 'From Scene'),
        line('world_valid_to', 'Until Scene')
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
        line('confidence', 'How Sure (0 to 1)'),
        line('target_scene', 'From Scene'),
        line('told_by', 'Told By', { kind: 'name' })
    ],
    MODIFY_ACT: [
        line('title', 'Title', { keepsWhenEmpty: true }),
        text('act_mandate', 'Description'),
        text('core_tension', 'Core Tension'),
        text('thematic_reversal', 'Thematic Reversal'),
        text('world_building_developments', 'World Developments'),
        text('opposition_and_counterpressure', 'Opposition & Counter-Pressure'),
        text('point_of_no_return', 'Point of No Return')
    ],
    PERSIST_FUTURE_MANDATE: [
        text('mandate_text', 'Note'),
        line('mandate_label', 'Heading'),
        line('target_scope', 'Kept With', {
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
        text('ending_hook', 'Ending Hook'),
        line('threads_advanced', 'Threads'),
        line('characters_in_focus', 'Characters in Focus', { kind: 'names' })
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
