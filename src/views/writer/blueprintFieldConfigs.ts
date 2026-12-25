/**
 * @module views/writer/blueprintFieldConfigs
 * Static field descriptor lists for the Blueprint view-mode tabs.
 */

import type { WriterCharacterStateFields, WriterSceneRecord } from './writerTypes';

export const sandboxFields: Array<{
    field: keyof Pick<
        WriterSceneRecord,
        'surface_activity' | 'the_hinge_moment' | 'main_character_heart' | 'other_character_heart'
    >;
    label: string;
    accent: string;
    placeholder: string;
}> = [
    {
        field: 'surface_activity',
        label: 'Physical activity',
        accent: 'text-ink-500',
        placeholder: 'No physical activity defined yet.'
    },
    {
        field: 'the_hinge_moment',
        label: 'Turning point',
        accent: 'text-gold-ink',
        placeholder: 'No turning point defined yet.'
    },
    {
        field: 'main_character_heart',
        label: 'POV inner tension',
        accent: 'text-ink-500',
        placeholder: 'No POV inner tension defined yet.'
    },
    {
        field: 'other_character_heart',
        label: "Counterpart's observable pressure",
        accent: 'text-ink-500',
        placeholder: 'No counterpart pressure defined yet.'
    }
];

export const craftFields: Array<{
    field: keyof Pick<
        WriterSceneRecord,
        | 'entrance_conditions'
        | 'exit_conditions'
        | 'micro_conflict_and_tactic'
        | 'sensory_palette'
        | 'scene_pacing_tempo'
        | 'character_voice_directives'
    >;
    label: string;
    placeholder: string;
}> = [
    {
        field: 'entrance_conditions',
        label: 'Opening state',
        placeholder: 'No opening state specified.'
    },
    {
        field: 'exit_conditions',
        label: 'Closing state',
        placeholder: 'No closing state specified.'
    },
    {
        field: 'micro_conflict_and_tactic',
        label: 'Immediate friction',
        placeholder: 'No immediate friction specified.'
    },
    {
        field: 'sensory_palette',
        label: 'Sensory palette (3 anchors)',
        placeholder: 'No sensory palette anchors specified.'
    },
    {
        field: 'scene_pacing_tempo',
        label: 'Scene pacing tempo',
        placeholder: 'No pacing tempo specified.'
    },
    {
        field: 'character_voice_directives',
        label: 'Character voice directives',
        placeholder: 'No character voice directives specified.'
    }
];

export const stateFields: Array<{
    key: keyof Pick<
        WriterCharacterStateFields,
        | 'location'
        | 'emotional_state'
        | 'physical_state'
        | 'unresolved_tension'
        | 'holding'
        | 'immediate_objective'
        | 'epistemic_knowledge'
    >;
    label: string;
}> = [
    { key: 'location', label: 'Location' },
    { key: 'emotional_state', label: 'Emotional state' },
    { key: 'physical_state', label: 'Physical state' },
    { key: 'unresolved_tension', label: 'Unresolved tension' },
    { key: 'holding', label: 'Holding / props' },
    { key: 'immediate_objective', label: 'Immediate objective' },
    { key: 'epistemic_knowledge', label: 'What they know' }
];
