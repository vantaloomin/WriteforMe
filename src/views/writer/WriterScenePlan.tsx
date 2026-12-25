/**
 * @module views/writer/WriterScenePlan
 * The plan of the scene: its facts, what happens in it, the rest behind Details, and how everyone
 * in it is. Each part has its own pencil. The parts are listed in `domain/story/scenePlan`.
 */

import { PlanEntries, PlanFold, PlanParts, SceneFacts, type AskFirst, type OpenPlanForm } from '@/components';
import { SCENE_DETAILS, SCENE_PLAN, plannedParts, stateEntry } from '@/domain/story';
import { useScenePlan } from '@/hooks/useScenePlan';
import type { WriterSceneRecord, WriterViewProps } from './writerTypes';

type WriterScenePlanProps = Pick<
    WriterViewProps,
    | 'story'
    | 'storyRef'
    | 'allNarrativeModes'
    | 'enableNarrativeLenses'
    | 'updateSceneBlueprint'
    | 'updateCharacterStateForScene'
    | 'openEditModal'
> & {
    openFormModal: OpenPlanForm;
    requestConfirm: AskFirst;
    isVisible: boolean;
    /** Beside the text there is room for one column. */
    isNarrow: boolean;
    currentScene: WriterSceneRecord;
    sceneNumber: string;
    selectedSequence: number;
    selectedScene: number;
};

export function WriterScenePlan(props: WriterScenePlanProps) {
    const { currentScene, selectedSequence, selectedScene, isNarrow, updateSceneBlueprint } = props;
    const { names, people, change, editPerson } = useScenePlan({
        ...props,
        sequence: selectedSequence,
        scene: selectedScene,
        openForm: props.openFormModal
    });
    const editing = {
        plan: currentScene,
        about: `Scene ${props.sceneNumber}`,
        names,
        onChange: change,
        openEditModal: props.openEditModal,
        openForm: props.openFormModal,
        askFirst: props.requestConfirm,
        isNarrow
    };

    return (
        <div className={props.isVisible ? 'min-w-0 p-4 sm:p-5 space-y-5' : 'hidden'}>
            <SceneFacts
                scene={currentScene}
                people={names.people.map(({ name }) => name)}
                allNarrativeModes={props.allNarrativeModes}
                enableNarrativeLenses={props.enableNarrativeLenses}
                onPatch={(patch) => updateSceneBlueprint(selectedSequence, selectedScene, patch)}
                isWide={!isNarrow}
                className="pb-5 border-b border-edge"
            />
            <PlanParts {...editing} parts={SCENE_PLAN} />
            <div className="border-t border-edge divide-y divide-edge">
                <PlanFold title="Details" line={plannedParts(SCENE_DETAILS, currentScene, names)}>
                    <PlanParts
                        {...editing}
                        parts={SCENE_DETAILS}
                        offered={[...SCENE_PLAN, ...SCENE_DETAILS]}
                    />
                </PlanFold>
                {people.length > 0 && (
                    <PlanFold title="How everyone is" line={people.map(({ name }) => name).join(', ')}>
                        <PlanEntries
                            noun="state"
                            entries={people.map(({ name, state }) => stateEntry(name, state))}
                            onEdit={editPerson}
                        />
                    </PlanFold>
                )}
            </div>
        </div>
    );
}
