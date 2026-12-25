/**
 * @module components/cards/sceneReaderParts
 * What the scene reader shows, in reading order. Each part is one field of the scene's plan, so
 * the reader can offer to edit exactly that field.
 */

import { SCENE_LABELS, SCENE_TYPE_LABELS } from '@/config/storyFieldLabels';
import { parseValueShiftInput } from '@/domain/story';
import { cleanCharacterNames } from '@/domain/continuity/characterNames';
import type { SceneRowData } from './SceneRow';

export interface SceneReaderPart {
    id: string;
    label: string;
    text: string;
    /** The change saving `value` makes to the scene. Without one the part is read-only. */
    patch?: (value: string) => Record<string, unknown>;
}

export const SCENE_TYPE_OPTIONS = [
    { value: 'PROACTIVE', label: SCENE_TYPE_LABELS.PROACTIVE },
    { value: 'REACTIVE', label: SCENE_TYPE_LABELS.REACTIVE }
];

export function isProactiveScene(scene: SceneRowData): boolean {
    return (
        String(scene.scene_type || '')
            .toLowerCase()
            .includes('proactive') || scene.scene_type === 'scene'
    );
}

/** "Calm → Panic", or whichever half is set. */
export function valueShiftLabel(raw: unknown): string {
    const { start_state: start, end_state: end } = parseValueShiftInput(raw);
    return start && end ? `${start} → ${end}` : start || end || '';
}

/** The names on a scene, whether it stores them as a list, objects or one comma-separated line. */
export function sceneCastNames(scene: SceneRowData): string[] {
    return cleanCharacterNames(scene.characters_present);
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** What a short field with nothing in it reads. */
export const SCENE_FIELD_UNSET = 'Not set';

/**
 * The long texts of a scene. Empty ones are left out, unless `editable`: then every text that
 * can be written is listed, so it can be filled in from the reader.
 */
export function sceneReaderParts(scene: SceneRowData, editable = false): SceneReaderPart[] {
    const causality = scene.causality;
    const parts: SceneReaderPart[] = [
        {
            id: 'scene_events',
            label: SCENE_LABELS.scene_events,
            text: text(scene.scene_events),
            patch: (value) => ({ scene_events: value })
        },
        {
            id: 'objective',
            label: SCENE_LABELS.objective,
            text: text(scene.objective) || text(scene.goal),
            patch: (value) => ({ objective: value, goal: value })
        },
        {
            id: 'surface_activity',
            label: SCENE_LABELS.surface_activity,
            text: text(scene.surface_activity),
            patch: (value) => ({ surface_activity: value })
        },
        {
            id: 'the_hinge_moment',
            label: SCENE_LABELS.the_hinge_moment,
            text: text(scene.the_hinge_moment),
            patch: (value) => ({ the_hinge_moment: value })
        },
        {
            id: 'transition_jump',
            label: SCENE_LABELS.transition_jump,
            text: text(scene.transition_jump),
            patch: (value) => ({ transition_jump: value })
        },
        {
            id: 'causality',
            label: SCENE_LABELS.causality,
            text: text(causality?.justification) || text(causality?.rationale)
        }
    ];
    return parts.filter((part) => part.text || (editable && part.patch));
}
