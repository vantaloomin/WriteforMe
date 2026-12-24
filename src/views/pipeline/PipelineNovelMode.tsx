/**
 * @module views/pipeline/PipelineNovelMode
 * The Story tab of Live Progress: how much is written and what comes next, what the story is made
 * of so far, the newest text, and the sequences by act. See `docs/STORY_PROGRESS.md`.
 */

import { PipelineLatest } from './PipelineLatest';
import { PipelineNovelHero } from './PipelineNovelHero';
import { PipelineSequenceMap } from './PipelineSequenceMap';
import { PipelineStorySteps } from './PipelineStorySteps';
import type { PipelineNovelModeProps } from './pipelineTypes';

export function PipelineNovelMode(props: PipelineNovelModeProps) {
    const { artifacts, storyProgress, isNovelGenerating, activePipelineWork, enterReaderMode, setView } = props;
    return (
        <div className="space-y-4 sm:space-y-6 animate-fade-in">
            <PipelineNovelHero {...props} />
            <div className="grid gap-4 sm:gap-6 items-start lg:grid-flow-col lg:auto-cols-fr">
                <PipelineStorySteps
                    steps={storyProgress.steps}
                    runningWork={isNovelGenerating ? activePipelineWork : null}
                    setView={setView}
                />
                <PipelineLatest artifacts={artifacts} enterReaderMode={enterReaderMode} />
            </div>
            <PipelineSequenceMap {...props} />
        </div>
    );
}
