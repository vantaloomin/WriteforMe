/**
 * @module views/writer/sceneBlueprintDraft
 * A scene's plan as the plan editor holds it, and back again.
 */

import { cleanCharacterNames } from '@/domain/continuity/characterNames';
import { parseValueShiftInput } from '@/domain/story';
import type {
    SceneBlueprintDraft,
    WriterPlotCommitment,
    WriterRelationshipChange,
    WriterSceneRecord,
    WriterTargetEpistemicDelta
} from './writerTypes';

export function extractCleanNames(raw: unknown): string[] {
    return Array.isArray(raw) ? cleanCharacterNames(raw) : [];
}

export function buildDraftFromScene(sc: WriterSceneRecord): SceneBlueprintDraft {
    const vs = parseValueShiftInput(sc.value_shift);
    const chars = extractCleanNames(sc.characters_present);

    const deltas: WriterTargetEpistemicDelta[] = Array.isArray(sc.target_epistemic_deltas)
        ? sc.target_epistemic_deltas.map((d) => ({
              holder: d?.holder || '',
              proposition_id: d?.proposition_id || d?.proposition || '',
              operation: d?.operation || 'ELEVATE_SUSPICION',
              to_stance: d?.to_stance || 'SUSPECTS_TRUE',
              to_confidence: d?.to_confidence ?? 0.45,
              trigger_clue: d?.trigger_clue || ''
          }))
        : [];

    const commitments: WriterPlotCommitment[] = Array.isArray(sc.plot_commitments)
        ? sc.plot_commitments.map((pc) =>
              typeof pc === 'object' && pc !== null ? { ...pc } : String(pc || '')
          )
        : typeof sc.plot_commitments === 'string' && sc.plot_commitments.trim()
          ? [sc.plot_commitments.trim()]
          : [];

    const mapRel = (rc: WriterRelationshipChange | string): WriterRelationshipChange =>
        typeof rc === 'object' && rc !== null
            ? { ...rc }
            : { from: '', to: '', feeling: String(rc || ''), trigger: '' };

    const rels: WriterRelationshipChange[] =
        Array.isArray(sc.relationship_changes) && sc.relationship_changes.length > 0
            ? sc.relationship_changes.map(mapRel)
            : Array.isArray(sc.relationship_shifts)
              ? sc.relationship_shifts.map(mapRel)
              : [];

    return {
        title: sc.title || '',
        scene_type: String(sc.scene_type || 'PROACTIVE').toUpperCase(),
        pov_character: sc.pov_character || '',
        setting: sc.setting || '',
        transition_jump: sc.transition_jump || '',
        dominant_narrative_mode: sc.dominant_narrative_mode || 'BASELINE_NEUTRAL',
        characters_present: chars,
        objective: sc.objective || sc.goal || '',
        scene_events: sc.scene_events || '',
        value_shift_start: vs.start_state || '',
        value_shift_end: vs.end_state || '',
        exit_hook: sc.exit_hook || '',
        surface_activity: sc.surface_activity || '',
        the_hinge_moment: sc.the_hinge_moment || '',
        main_character_heart: sc.main_character_heart || '',
        other_character_heart: sc.other_character_heart || '',
        atmospheric_overview: sc.atmospheric_overview || '',
        modality_hand: Array.isArray(sc.modality_hand) ? [...sc.modality_hand] : [],
        entrance_conditions: sc.entrance_conditions || sc.entrance_condition || '',
        exit_conditions: sc.exit_conditions || sc.exit_condition || '',
        micro_conflict_and_tactic: sc.micro_conflict_and_tactic || '',
        sensory_palette: sc.sensory_palette || '',
        scene_pacing_tempo: sc.scene_pacing_tempo || '',
        character_voice_directives: sc.character_voice_directives || '',
        epistemic_friction_level: sc.epistemic_friction_level || '',
        target_epistemic_deltas: deltas,
        active_thread_ids_text: Array.isArray(sc.active_thread_ids)
            ? sc.active_thread_ids.join(', ')
            : '',
        thread_weaving_notes: sc.thread_weaving_notes || '',
        plot_commitments: commitments,
        relationship_changes: rels
    };
}

/** The scene fields to save for a draft: names and ids split, blank rows dropped. */
export function sceneFieldsFromDraft(d: SceneBlueprintDraft): Record<string, unknown> {
    const parsedThreadIds = String(d.active_thread_ids_text || '')
        .split(/[,;\n]+/)
        .map((x) => x.trim())
        .filter(Boolean);
    const cleanedDeltas = (Array.isArray(d.target_epistemic_deltas) ? d.target_epistemic_deltas : [])
        .map((item) => ({
            holder: String(item.holder || '').trim(),
            proposition_id: String(item.proposition_id || '').trim(),
            operation: String(item.operation || 'ELEVATE_SUSPICION').trim(),
            to_stance: String(item.to_stance || 'SUSPECTS_TRUE').trim(),
            to_confidence: Number.isFinite(parseFloat(String(item.to_confidence)))
                ? parseFloat(String(item.to_confidence))
                : 0.45,
            trigger_clue: String(item.trigger_clue || '').trim()
        }))
        .filter((item) => item.holder || item.proposition_id || item.trigger_clue);
    const cleanedCommitments = (Array.isArray(d.plot_commitments) ? d.plot_commitments : [])
        .map((pc) => (typeof pc === 'object' && pc !== null ? pc : String(pc || '').trim()))
        .filter((pc) =>
            typeof pc === 'object' ? Boolean(pc.description || pc.exact_terms || pc.consequence) : Boolean(pc)
        );
    const cleanedRels = (Array.isArray(d.relationship_changes) ? d.relationship_changes : []).filter(
        (rc) => rc && (rc.from || rc.to || rc.feeling || rc.trigger)
    );

    return {
        title: d.title,
        scene_type: d.scene_type,
        pov_character: d.pov_character,
        setting: d.setting,
        transition_jump: d.transition_jump,
        dominant_narrative_mode: d.dominant_narrative_mode,
        characters_present: Array.isArray(d.characters_present) ? [...d.characters_present] : [],
        objective: d.objective,
        goal: d.objective,
        scene_events: d.scene_events,
        value_shift: { start_state: d.value_shift_start, end_state: d.value_shift_end },
        exit_hook: d.exit_hook,
        surface_activity: d.surface_activity,
        the_hinge_moment: d.the_hinge_moment,
        main_character_heart: d.main_character_heart,
        other_character_heart: d.other_character_heart,
        atmospheric_overview: d.atmospheric_overview,
        modality_hand: d.modality_hand,
        entrance_conditions: d.entrance_conditions,
        exit_conditions: d.exit_conditions,
        micro_conflict_and_tactic: d.micro_conflict_and_tactic,
        sensory_palette: d.sensory_palette,
        scene_pacing_tempo: d.scene_pacing_tempo,
        character_voice_directives: d.character_voice_directives,
        epistemic_friction_level: d.epistemic_friction_level,
        target_epistemic_deltas: cleanedDeltas,
        active_thread_ids: parsedThreadIds,
        thread_weaving_notes: d.thread_weaving_notes,
        plot_commitments: cleanedCommitments,
        relationship_changes: cleanedRels,
        relationship_shifts: cleanedRels
    };
}

/** Whether the plan editor holds anything the scene's plan does not. */
export function isBlueprintDraftChanged(draft: SceneBlueprintDraft | null, sc: WriterSceneRecord): boolean {
    return draft !== null && JSON.stringify(draft) !== JSON.stringify(buildDraftFromScene(sc));
}
