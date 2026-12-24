# The next step

Story Outline and Scene Studio both know what the story needs next, so the author never has to look for it.

- **Story Outline** has one black button, and it is always the next step: generate the acts, weave the sequences, weave the scenes of the first empty sequence, write the first scene without text, and at the end open the Reading Room. While anything runs, the running step stands there instead. Doing a part over (Recreate Acts, Re-Weave Sequences) is in the Reset Story menu, because it throws work away.
- **Scene Studio** always opens on a scene that exists. The picked scene is remembered between visits. When it belongs to another story or is gone, the first scene without text opens. While a story has no scenes the tab is off, and a link to it leads to the outline.
- A scene with text opens on Manuscript, one without on Blueprint. On a phone the facts about the scene (point of view, setting, cast) stand under Blueprint, so the text comes first. When writing starts, the pane turns to Manuscript, unless the plan is being edited. It shows how long the scene has taken, and the draft as soon as the first one is in, before the checks and the polish are done. A draft whose step was stopped stays there until the author keeps it or writes the scene again.

## Code

| Path | Holds |
| --- | --- |
| `src/domain/story/nextStep.ts` | `nextOutlineStep`, `sceneToOpen`, `isSceneWritten`, `sceneNumber` |
| `src/hooks/useSceneToShow.ts` | Which scene and which tab Scene Studio opens on |
| `src/views/structure/OutlineNextStep.tsx` | The button |
| `src/views/writer/SceneWithoutText.tsx` | Not written yet, being written, and a draft that was not saved |
| `src/stores/useSceneWritingStore.ts` | The scene being written, since when, its draft, and a draft a stopped step left behind |

Autopilot has its own order of work in `src/pipeline/autopilotNextWork.ts`, because it also plans scenes that are blank and runs the last check.

Tests: `tests/unit/next-step.test.tsx`.
