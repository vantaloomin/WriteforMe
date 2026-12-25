/**
 * @module config/storyFieldLabels
 * What a writer calls each part of the plan. The Overview shows and edits the parts under these
 * names, and a requested change lists them under the same ones. The keys are the stored fields.
 */

/** The story arc, in the order it is read. */
export const STORY_ARC_LABELS = {
    heart_of_the_dilemma: 'Central dilemma',
    core_thematic_argument: 'What the story says',
    inciting_incident: 'Inciting incident',
    starting_value_state: 'Main character at the start',
    ending_value_state: 'Main character at the end',
    major_surprises_and_twists: 'Twists',
    counterforce_engine: 'What stands in the way',
    foundational_payoffs: 'Promises the ending keeps'
} as const;

export const GENRE_LABELS = {
    primary_engine: 'Kind of story',
    tropes_played_straight: 'Convention it keeps',
    tropes_subverted: 'Convention it breaks',
    boundaries: 'Rules it never breaks'
} as const;

export const TONE_LABELS = {
    authorial_triangulation: 'Reads like',
    sensory_directive: 'Physical detail'
} as const;

/** What an older story, or one written by hand, has in place of the authors it reads like. */
export const MOOD_LABEL = 'Mood';

export const PROSE_STYLE_LABELS = {
    focalizer_bias: 'What the main character notices',
    thematic_lexicon: 'Vocabulary',
    syntactic_rhythm: 'Sentence rhythm',
    anti_patterns: 'Habit to avoid'
} as const;

export const THREAD_COST_LABEL = 'What it costs the other threads';

/** One character's arc. */
export const CHARACTER_ARC_LABELS = {
    lie_believed: 'What holds them back',
    truth_needed: 'What they need to see',
    arc_catalyst: 'What changes them',
    web_pressure: 'Effect on the others'
} as const;
