/**
 * @module views/dashboard/DashboardInitializationBanner
 * The top of the Overview until a story has its cast, world and arc: the button that creates them,
 * how far that has come, or the button that goes on after it was stopped.
 */

import { CheckCircle2, Feather, Loader2 } from '@/components';
import { isInterviewed } from '@/domain/cast';
import type { DashboardViewProps } from './dashboardTypes';

type DashboardInitializationBannerProps = Pick<
    DashboardViewProps,
    'story' | 'loading' | 'initializingStoryId' | 'initStory' | 'finishCreation'
>;

const CARD =
    '-order-3 xl:order-none bg-surface p-5 rounded-2xl border border-edge-strong shadow-sm flex flex-wrap items-center justify-between gap-x-6 gap-y-3';
const BUTTON =
    'min-h-11 md:min-h-[2.375rem] px-4 rounded-xl text-xs font-bold bg-btn hover:bg-btn-hover text-btn-ink flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer';

interface CreationStep {
    label: string;
    isDone: boolean;
}

/** What is made before the outline, in order. */
function creationSteps(story: DashboardViewProps['story']): CreationStep[] {
    const cast = story.cast || [];
    const interviewed = cast.filter(isInterviewed).length;
    const memory = story.memory;
    const notes =
        memory?.version === 1
            ? memory.canon_entries.filter((entry) => entry.status === 'active').length
            : (story.lore || []).length;
    const hasNotes = notes > 0 || Boolean(story.world_primer);
    return [
        ...(hasNotes
            ? [{ label: 'World notes read', isDone: Boolean(story.world_primer || story.status_quo) }]
            : []),
        {
            label: 'Cast and world',
            isDone: Boolean(story.status_quo || story.heart_of_the_dilemma || cast.length > 0)
        },
        {
            label: cast.length > 0 ? `Interviews, ${interviewed} of ${cast.length}` : 'Interviews',
            isDone: cast.length > 0 && interviewed >= cast.length
        },
        { label: 'Story arc', isDone: Boolean(story.core_thematic_argument) }
    ];
}

export function DashboardInitializationBanner({
    story,
    loading,
    initializingStoryId,
    initStory,
    finishCreation
}: DashboardInitializationBannerProps) {
    if (!story?.id) return null;
    const isRunning = initializingStoryId === story.id;
    const wasStopped =
        !loading &&
        Boolean(story.status_quo && story.cast?.length) &&
        !story.core_thematic_argument &&
        !story.acts?.length;
    if (isRunning || wasStopped) {
        const steps = creationSteps(story);
        const current = steps.findIndex((step) => !step.isDone);
        return (
            <div className={`${CARD} animate-fade-in`}>
                <ol className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                    {steps.map((step, index) => (
                        <li
                            key={step.label}
                            aria-current={index === current ? 'step' : undefined}
                            className={`flex items-center gap-2 tabular-nums ${
                                index === current ? 'font-semibold text-ink-900' : 'text-ink-500'
                            }`}
                        >
                            {step.isDone && (
                                <CheckCircle2
                                    size={15}
                                    className="shrink-0 text-sage-700"
                                    aria-label="Done"
                                />
                            )}
                            {isRunning && index === current && (
                                <Loader2
                                    size={15}
                                    className="shrink-0 animate-spin text-gold-ink"
                                    aria-hidden="true"
                                />
                            )}
                            {step.label}
                        </li>
                    ))}
                </ol>
                {!isRunning && (
                    <button type="button" onClick={() => void finishCreation()} className={BUTTON}>
                        Go on
                    </button>
                )}
            </div>
        );
    }
    const hasNothingYet = story.concept && !story.status_quo && !story.cast?.length;
    if (loading || !hasNothingYet) return null;
    return (
        <div className={CARD}>
            <div className="text-lg font-bold text-ink-900 font-serif">No cast or world yet</div>
            <button
                type="button"
                onClick={() => initStory(false, { existingStory: story })}
                className={BUTTON}
            >
                <Feather size={13} className="text-btn-accent" aria-hidden="true" />
                Create Cast &amp; World
            </button>
        </div>
    );
}
