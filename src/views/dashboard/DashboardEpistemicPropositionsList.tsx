/**
 * @module views/dashboard/DashboardEpistemicPropositionsList
 * Active propositions card list inside the GESM tab: per-proposition claim,
 * dramatic-irony badge, action row, and the nested character belief matrix.
 */

import { DashboardEpistemicBeliefMatrix } from './DashboardEpistemicBeliefMatrix';
import { Edit3, Eye, Trash2 } from '@/components';
import { isBeliefActiveAt, resolveEntityDisplayName } from '@/domain/continuity';
import type { ContinuityStoryState } from '@/domain/continuity';
import type { DashboardEpistemicBeliefEdge, DashboardEpistemicProposition, DashboardEpistemicPanelProps } from './dashboardTypes';

type DashboardEpistemicPropositionsListProps = Pick<
    DashboardEpistemicPanelProps,
    | 'story'
    | 'epistemicScrubberCoord'
    | 'epistemicFilterChar'
    | 'setEditingPropModal'
    | 'setEditingBeliefModal'
    | 'handleDeleteProposition'
    | 'handleInvalidateBelief'
> & {
    rawEdges: DashboardEpistemicBeliefEdge[];
    activeProps: DashboardEpistemicProposition[];
    beliefStoryArg: Parameters<typeof isBeliefActiveAt>[2];
};

export function DashboardEpistemicPropositionsList({
    story,
    epistemicScrubberCoord,
    epistemicFilterChar,
    setEditingPropModal,
    setEditingBeliefModal,
    handleDeleteProposition,
    handleInvalidateBelief,
    rawEdges,
    activeProps,
    beliefStoryArg
}: DashboardEpistemicPropositionsListProps) {
    return (
        <>
                            {/* Active Propositions Cards List */}
                            {activeProps.length === 0 ? (
                                <div className="p-8 text-center bg-inset/60 rounded-xl border border-dashed border-edge-strong space-y-2">
                                    <p className="text-xs text-ink-500 font-medium">
                                        No propositions active at Scene {epistemicScrubberCoord}{' '}
                                        matching current filter.
                                    </p>
                                    <p className="text-xs text-ink-400">
                                        Click &quot;+ New Prop&quot; above to declare a world fact,
                                        secret, or lie at this coordinate.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {activeProps.map((p) => {
                                        const activeBeliefs = rawEdges.filter(
                                            (e) =>
                                                e.proposition_id === p.id &&
                                                isBeliefActiveAt(
                                                    e as unknown as Parameters<
                                                        typeof isBeliefActiveAt
                                                    >[0],
                                                    epistemicScrubberCoord,
                                                    beliefStoryArg
                                                ) &&
                                                (epistemicFilterChar === 'ALL' ||
                                                    e.holder_id === epistemicFilterChar)
                                        );

                                        const readerBelief = rawEdges.find(
                                            (e) =>
                                                e.proposition_id === p.id &&
                                                e.holder_id === 'meta_reader' &&
                                                isBeliefActiveAt(
                                                    e as unknown as Parameters<
                                                        typeof isBeliefActiveAt
                                                    >[0],
                                                    epistemicScrubberCoord,
                                                    beliefStoryArg
                                                )
                                        );

                                        const hasIrony =
                                            readerBelief &&
                                            (readerBelief.stance === 'BELIEVES_TRUE' ||
                                                readerBelief.stance === 'SUSPECTS_TRUE') &&
                                            activeBeliefs.some(
                                                (b) =>
                                                    b.holder_id !== 'meta_reader' &&
                                                    (b.stance === 'BELIEVES_FALSE' ||
                                                        b.stance === 'DOUBTS')
                                            );

                                        return (
                                            <div
                                                key={p.id}
                                                className="bg-inset rounded-xl p-4 border border-edge space-y-3 hover:border-edge-strong transition-colors"
                                            >
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-edge">
                                                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                                                p.objective_truth === 'TRUE'
                                                                    ? 'bg-sage-tint text-sage-800 border border-sage-edge'
                                                                    : p.objective_truth === 'FALSE'
                                                                      ? 'bg-blush-tint text-blush-800 border border-blush-edge'
                                                                      : 'bg-ember-tint text-ember-800 border border-ember-edge'
                                                            }`}
                                                        >
                                                            {p.objective_truth}
                                                        </span>
                                                        <span className="min-w-0 break-words px-2 py-0.5 rounded text-xs bg-surface text-ink-600 border border-edge">
                                                            {resolveEntityDisplayName(
                                                                p.subject_id,
                                                                story as unknown as ContinuityStoryState
                                                            )}{' '}
                                                            · {String(p.predicate || '').replace(/_/g, ' ').toLowerCase()} ·{' '}
                                                            {p.object_id || 'world'}
                                                        </span>
                                                        <span className="text-xs tabular-nums text-ink-400">
                                                            Valid:{' '}
                                                            {p.world_valid_from_scene || '0.0'} →{' '}
                                                            {p.world_valid_to_scene || 'Present'}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEditingBeliefModal({
                                                                    isOpen: true,
                                                                    isNew: true,
                                                                    holder_id:
                                                                        story.cast?.[0]?.id ||
                                                                        'meta_reader',
                                                                    proposition_id: p.id,
                                                                    stance: 'BELIEVES_TRUE',
                                                                    confidence: 0.85,
                                                                    source_type:
                                                                        'DIRECT_OBSERVATION',
                                                                    source_agent_id: '',
                                                                    acquired_at_scene:
                                                                        epistemicScrubberCoord,
                                                                    invalidated_at_scene: ''
                                                                })
                                                            }
                                                            className="px-2 py-0.5 rounded text-xs bg-surface hover:bg-wash border border-edge text-ink-600 hover:text-ink-900 transition-colors"
                                                            title="Add character belief for this proposition"
                                                        >
                                                            + Belief
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEditingPropModal({
                                                                    isOpen: true,
                                                                    isNew: false,
                                                                    ...p
                                                                })
                                                            }
                                                            className="p-1 text-ink-400 hover:text-ink-800 transition-colors"
                                                            title="Edit Proposition"
                                                        >
                                                            <Edit3 size={12} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteProposition(p.id)
                                                            }
                                                            className="p-1 text-ink-400 hover:text-blush-600 transition-colors"
                                                            title="Delete Proposition"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Claim Text */}
                                                <div className="text-xs sm:text-sm text-ink-900 font-serif leading-relaxed">
                                                    &quot;{p.claim_text}&quot;
                                                </div>

                                                {/* Dramatic Irony Badge */}
                                                {hasIrony && (
                                                    <div className="text-xs tabular-nums text-plum-700 bg-plum-tint px-2.5 py-1 rounded-md border border-plum-edge flex items-center gap-1.5">
                                                        <Eye
                                                            size={11}
                                                            className="text-plum-700 shrink-0"
                                                        />
                                                        <span>
                                                            <strong>Dramatic Irony:</strong> Reader
                                                            knows this proposition while active
                                                            scene character perspective holds
                                                            opposing or doubtful belief.
                                                        </span>
                                                    </div>
                                                )}

                                                <DashboardEpistemicBeliefMatrix
                                                    story={story}
                                                    epistemicScrubberCoord={epistemicScrubberCoord}
                                                    setEditingBeliefModal={setEditingBeliefModal}
                                                    handleInvalidateBelief={handleInvalidateBelief}
                                                    activeBeliefs={activeBeliefs}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
        </>
    );
}
