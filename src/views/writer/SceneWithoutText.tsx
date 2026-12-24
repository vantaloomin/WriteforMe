/**
 * @module views/writer/SceneWithoutText
 * The manuscript of a scene that has no saved text: the button that writes it, or, while it is
 * being written, how long that has taken and the draft as soon as there is one.
 */

import { useEffect, useState } from 'react';
import { Feather, Loader2 } from '@/components';
import { useKeepsPlace } from '@/hooks';
import { usePipelineStore } from '@/stores';
import { formatElapsed, formatReaderProse } from '@/utils';
import { PROSE_CLASS } from './proseClass';

export interface SceneWithoutTextProps {
    /** "0-2": the sequence and the scene, as prose is stored. */
    sceneKey: string;
    /** Whether some step is running, for this scene or another. */
    isBusy: boolean;
    onWrite: () => void;
}

/** Seconds are read out by nobody: the status beside them says what is going on. */
function TimeTaken() {
    const since = usePipelineStore((s) => s.generatingSceneSince);
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    return <span className="text-ink-500 tabular-nums">{formatElapsed(now - (since ?? now))}</span>;
}

export function SceneWithoutText({ sceneKey, isBusy, onWrite }: SceneWithoutTextProps) {
    const isBeingWritten = usePipelineStore((s) => s.generatingSceneKey) === sceneKey;
    const draft = usePipelineStore((s) => (s.generatingSceneKey === sceneKey ? s.generatingSceneDraft : ''));
    const { placeRef, notePress } = useKeepsPlace(isBeingWritten);

    return (
        <div ref={placeRef} tabIndex={-1} className="min-h-[45vh] p-5 sm:p-8 flex flex-col outline-none">
            <div className="flex items-center gap-2 text-sm text-ink-700">
                {isBeingWritten && (
                    <Loader2 size={14} className="shrink-0 animate-spin text-gold-ink" aria-hidden="true" />
                )}
                <span role="status">
                    {isBeingWritten && (draft ? 'Checking the draft' : 'Writing this scene')}
                </span>
                {isBeingWritten && <TimeTaken />}
            </div>
            {draft && (
                <div
                    className={`${PROSE_CLASS} mt-6`}
                    dangerouslySetInnerHTML={{ __html: formatReaderProse(draft) }}
                />
            )}
            {!isBeingWritten && (
                <div className="flex-1 flex flex-col justify-center items-center gap-4">
                    <h3 className="text-lg font-bold font-serif text-ink-900">Not written yet</h3>
                    <button
                        type="button"
                        onClick={() => {
                            notePress();
                            onWrite();
                        }}
                        disabled={isBusy}
                        className="min-h-11 px-5 bg-btn hover:bg-btn-hover text-btn-ink rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <Feather size={14} aria-hidden="true" className="text-btn-accent" /> Write Scene
                    </button>
                </div>
            )}
        </div>
    );
}
