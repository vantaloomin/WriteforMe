/**
 * @module views/pipeline/PipelineSequenceMap
 * The sequences of the story by act, each with the scenes that are written. While the sequences
 * are being planned, those that are ready show here under their own names.
 */

import { CheckCircle2, WorkingMark } from '@/components';
import { actHeading, progressPct, type SequenceProgressItem } from '@/domain/story';
import type { PipelineNovelModeProps } from './pipelineTypes';

type PipelineSequenceMapProps = Pick<
    PipelineNovelModeProps,
    'story' | 'storyProgress' | 'isNovelGenerating' | 'activePipelineWork' | 'setSelectedSequence' | 'setView'
>;

function SequenceTile({
    sequence,
    isWorking,
    onOpen
}: {
    sequence: SequenceProgressItem;
    isWorking: boolean;
    /** Missing while the sequence is not in the outline, so there is nothing to open. */
    onOpen?: () => void;
}) {
    const { number, title, isWoven, writtenScenes, totalScenes } = sequence;
    const isDone = isWoven && writtenScenes >= totalScenes;
    const scenes = totalScenes === 1 ? 'scene' : 'scenes';
    const look = `min-w-0 p-3 rounded-xl border text-left flex flex-col gap-1.5 ${
        isWorking ? 'border-gold bg-gold-tint/25' : 'border-edge bg-inset'
    }`;
    const content = (
        <>
            <span className="flex items-start justify-between gap-2">
                <span className="font-bold text-sm text-ink-900 line-clamp-2 break-words min-w-0">
                    {title ? `${number}. ${title}` : `Sequence ${number}`}
                </span>
                {isWorking ? (
                    <WorkingMark label="Being worked on now" size={14} />
                ) : (
                    isDone && (
                        <span role="img" aria-label="Written" title="Written" className="shrink-0">
                            <CheckCircle2 size={14} className="text-sage-700" aria-hidden="true" />
                        </span>
                    )
                )}
            </span>
            <span className="text-xs text-ink-600 space-y-1.5">
                <span className="block">
                    {isWoven
                        ? writtenScenes > 0 && !isDone
                            ? `${writtenScenes} of ${totalScenes} ${scenes}`
                            : `${totalScenes} ${scenes}`
                        : `About ${totalScenes} ${scenes}`}
                </span>
                {writtenScenes > 0 && !isDone && (
                    <span className="block w-full h-1 bg-mist-200 rounded-full overflow-hidden">
                        <span
                            className="block h-full rounded-full bg-gold"
                            style={{ width: `${progressPct(writtenScenes, totalScenes)}%` }}
                        />
                    </span>
                )}
            </span>
        </>
    );
    return onOpen ? (
        <button type="button" onClick={onOpen} className={`${look} transition-colors cursor-pointer hover:border-gold`}>
            {content}
        </button>
    ) : (
        <div className={look}>{content}</div>
    );
}

export function PipelineSequenceMap({
    story,
    storyProgress,
    isNovelGenerating,
    activePipelineWork,
    setSelectedSequence,
    setView
}: PipelineSequenceMapProps) {
    const { sequences, seqCount } = storyProgress;
    const actNumbers = [...new Set(sequences.map((sequence) => sequence.actNumber))].sort((a, b) => a - b);
    // Numbers alone say nothing, so the map waits for the first name.
    if (seqCount === 0 && !sequences.some((sequence) => sequence.title)) return null;
    const open = (index: number) => {
        setSelectedSequence(index);
        setView('sequence_dashboard');
    };
    return (
        <section className="p-5 sm:p-6 rounded-2xl bg-surface border border-edge shadow-sm space-y-5">
            {actNumbers.map((act) => (
                <div key={act} className="space-y-2.5">
                    <h3 className="font-serif font-bold text-ink-900">
                        {actHeading(act, story.acts?.[act - 1]?.title)}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                        {sequences
                            .filter((sequence) => sequence.actNumber === act)
                            .map((sequence) => (
                                <SequenceTile
                                    key={sequence.index}
                                    sequence={sequence}
                                    isWorking={isNovelGenerating && activePipelineWork?.seqIdx === sequence.index}
                                    onOpen={sequence.index < seqCount ? () => open(sequence.index) : undefined}
                                />
                            ))}
                    </div>
                </div>
            ))}
        </section>
    );
}
