/**
 * @module views/writer/SceneBeats
 * The beats an older version planned for the scene, to read, with the pictures drawn for them.
 */

import { PlanEntries, PlanFold } from '@/components';
import { sceneBeats } from '@/domain/story';
import { SceneIllustration } from './SceneIllustration';

export interface SceneBeatsProps {
    beats: unknown;
    pictureOf: (index: number) => string | undefined;
    onDeletePicture: (index: number) => void;
}

export function SceneBeats({ beats, pictureOf, onDeletePicture }: SceneBeatsProps) {
    const entries = sceneBeats(beats);
    if (entries.length === 0) return null;
    return (
        <PlanFold title="Beats" line={String(entries.length)}>
            <PlanEntries
                noun="beat"
                entries={entries}
                below={(index) => (
                    <SceneIllustration
                        src={pictureOf(index)}
                        alt={`Beat ${index + 1}`}
                        isSmall
                        onDelete={() => onDeletePicture(index)}
                    />
                )}
            />
        </PlanFold>
    );
}
