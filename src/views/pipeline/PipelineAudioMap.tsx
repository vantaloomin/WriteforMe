/**
 * @module views/pipeline/PipelineAudioMap
 * The written scenes by sequence and what recording each has. One that is ready plays from here;
 * any other opens its page.
 */

import { Play, Square, WorkingMark } from '@/components';
import { formatAudioDuration, sequenceHeading, type AudioScene } from '@/domain/story';
import { PIPELINE_MAP, PIPELINE_TILES, PipelineTile } from './PipelineTile';
import type { PipelineAudioTabProps } from './pipelineTypes';

type PipelineAudioMapProps = Pick<
    PipelineAudioTabProps,
    'audioProgress' | 'playingScene' | 'playSceneAudio' | 'stopAllAudioPlayback' | 'openScene'
>;

function stateText({ state, seconds, problem }: AudioScene): string {
    switch (state) {
        case 'ready':
            return formatAudioDuration(seconds);
        case 'recording':
            return 'Recording';
        case 'failed':
            return `Failed: ${problem}`;
        case 'text_changed':
            return 'Text has changed';
        case 'voice_changed':
            return 'Voice has changed';
        default:
            return 'Not recorded';
    }
}

export function PipelineAudioMap(props: PipelineAudioMapProps) {
    const { audioProgress, playingScene } = props;
    if (audioProgress.sequences.length === 0) return null;

    const tile = (scene: AudioScene) => {
        const { seqIdx, sceneIdx, number, title, state } = scene;
        const isReady = state === 'ready';
        const isPlaying = playingScene?.seqIdx === seqIdx && playingScene.sceneIdx === sceneIdx;
        const press = () => {
            if (isPlaying) props.stopAllAudioPlayback();
            else if (isReady) void props.playSceneAudio(seqIdx, sceneIdx, { autoplay: true, follow: false });
            else props.openScene(scene);
        };
        return (
            <PipelineTile
                key={`${seqIdx}-${sceneIdx}`}
                title={`${number} ${title}`.trim()}
                label={isPlaying ? 'Stop' : isReady ? 'Listen' : 'Open the scene'}
                isWorking={state === 'recording' || isPlaying}
                onPress={press}
                mark={
                    state === 'recording' ? (
                        <WorkingMark label="Recording now" size={14} />
                    ) : isPlaying ? (
                        <Square
                            size={12}
                            className="mt-1 shrink-0 fill-current text-ink-800"
                            aria-hidden="true"
                        />
                    ) : (
                        isReady && (
                            <Play
                                size={12}
                                className="mt-1 shrink-0 fill-current text-ink-600"
                                aria-hidden="true"
                            />
                        )
                    )
                }
            >
                <span
                    className={`block line-clamp-3 break-words ${state === 'failed' ? 'text-blush-700' : ''}`}
                >
                    {stateText(scene)}
                </span>
            </PipelineTile>
        );
    };

    return (
        <section className={PIPELINE_MAP}>
            {audioProgress.sequences.map((sequence) => (
                <div key={sequence.index} className="space-y-2.5">
                    <h3 className="font-serif font-bold text-ink-900">
                        {sequenceHeading(sequence.number, sequence.title)}
                    </h3>
                    <div className={PIPELINE_TILES}>{sequence.scenes.map(tile)}</div>
                </div>
            ))}
        </section>
    );
}
