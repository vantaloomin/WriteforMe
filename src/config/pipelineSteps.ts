/**
 * @module config/pipelineSteps
 * The steps a story is made in, in the writer's words, and which step a logged call belongs to.
 * The ids are stored in logs, so a step keeps its id and a new one gets the next free number.
 * See `docs/STORY_STEPS.md`.
 */

import { VIEW_LABELS } from './modelPresets';
import { STORY_FORM_TITLE } from './storyForms';

export interface PipelineStep {
    id: number;
    title: string;
    /** One plain sentence: what this step does for the story. */
    summary: string;
    iconName: string;
}

export interface PipelineStepGroup {
    title: string;
    steps: readonly PipelineStep[];
}

// Not a tick: on this page a tick means done.
const CHECK = 'search';

export const PIPELINE_STEP_GROUPS: readonly PipelineStepGroup[] = [
    {
        title: 'The idea',
        steps: [
            { id: 7, title: 'World notes', summary: 'Sums up the world notes you add, or builds a world you ask for.', iconName: 'globe' },
            { id: 1, title: 'Concept', summary: 'Turns your idea into a premise, a cast and the basics of the world.', iconName: 'book-open' },
            { id: 23, title: STORY_FORM_TITLE, summary: 'Picks the shape of the story, such as three acts, when you leave it open.', iconName: 'columns-3' },
            { id: 2, title: 'Interviews', summary: 'Interviews each character to find their voice, wants and flaws.', iconName: 'users' },
            { id: 3, title: 'Story arc', summary: 'Maps where the story starts, where it ends and how each character changes.', iconName: 'git-branch' },
            { id: 4, title: 'Story arc check', summary: 'Checks that the arc holds together before anything is built on it.', iconName: CHECK }
        ]
    },
    {
        title: VIEW_LABELS.structure,
        steps: [
            { id: 5, title: 'Acts', summary: 'Splits the story into acts and marks the turning points in each.', iconName: 'layers' },
            { id: 6, title: 'Act check', summary: "Checks that each act's turns are earned and follow from what came before.", iconName: CHECK },
            { id: 9, title: 'Sequences', summary: 'Breaks the acts into sequences, each with a question to answer.', iconName: 'book' },
            { id: 10, title: 'Sequence check', summary: 'Checks that every sequence serves its act and ends on a hook.', iconName: CHECK },
            { id: 11, title: 'Scene plans', summary: 'Plans the scenes of a sequence: who is in them, what happens and what changes.', iconName: 'film' },
            { id: 12, title: 'Scene plan check', summary: 'Checks that the scenes follow from each other and fixes small problems.', iconName: CHECK }
        ]
    },
    {
        title: 'Text',
        steps: [
            { id: 18, title: 'Writing', summary: 'Writes the scene.', iconName: 'feather' },
            { id: 19, title: 'Text check', summary: 'Compares the scene with its plan and the story so far, and repairs what does not match.', iconName: CHECK },
            { id: 20, title: VIEW_LABELS.inspector, summary: 'Notes what changed for the cast, the world and open threads, for later scenes.', iconName: 'save' }
        ]
    },
    {
        title: 'When you ask for it',
        steps: [
            { id: 25, title: VIEW_LABELS.directive, summary: 'Plans a change you ask for, makes it and checks what it touches.', iconName: 'edit-3' },
            { id: 21, title: VIEW_LABELS.editorial, summary: 'Reads the whole story cold, marks weak spots and revises them.', iconName: 'scale' },
            { id: 26, title: 'Pictures', summary: 'Describes a cover, a portrait or a scene for the image generator.', iconName: 'image' },
            { id: 22, title: 'Audio', summary: 'Reads the story aloud with a separate voice for each character.', iconName: 'volume-2' }
        ]
    }
];

const STEPS = new Map(PIPELINE_STEP_GROUPS.flatMap(({ steps }) => steps.map((step) => [step.id, step] as const)));

/** What a step is called, or nothing for a call that belongs to none. */
export const pipelineStepTitle = (id: unknown): string | undefined => STEPS.get(Number(id))?.title;

/** By the name of a call in the log. The first that matches wins, so a check comes before what it checks. */
const STEP_OF_CALL: ReadonlyArray<readonly [number, RegExp]> = [
    [21, /editorial harness/i],
    [25, /^directive/i],
    [26, /image prompt|portrait prompt/i],
    [22, /audio|voice director|performance tagger/i],
    [7, /world builder|world primer|^lore /i],
    [1, /conceptual|^series (architect|lead|book)/i],
    [2, /character develop/i],
    [4, /story arc.*reviewer|surgical editor \(story arc/i],
    [3, /story arc/i],
    [23, /story form/i],
    [6, /act (agent|planner) reviewer|surgical editor \(act /i],
    [5, /act (agent|planner)|bookends destination/i],
    [10, /sequence agent reviewer|surgical editor \(sequence agent/i],
    [9, /sequence agent|bookends/i],
    [12, /scene agent reviewer|surgical editor \(scene agent/i],
    [11, /scene agent|scene filler/i],
    [20, /archivist|compressor|record keeper|epistemic/i],
    [19, /reviewer|auditor|surgical|slop|polish|bridge|secret leak|dead character|stock names|entity name|repeated phrase|value shift/i],
    [18, /writing agent|character lines|passage rewrite/i]
];

export function mapLogNameToStepId(name: string | null | undefined): number | null {
    return STEP_OF_CALL.find(([, pattern]) => pattern.test(name || ''))?.[0] ?? null;
}
