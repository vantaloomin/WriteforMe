# The scene page

One scene on its own page: its title and what can be done with it, then its plan and its text. **Plan** and **Text** take turns, or stand **Side by side** where the window is wide. A scene with text opens on Text, one without on Plan.

## The plan

One page to read, with a pencil beside each part. There is no edit mode: a pencil opens the text editor or a small form, and saving changes that part alone.

- **Facts** (kind, point of view, setting, time since the last scene, what changes, lens, who is there) are changed where they stand. `SceneFacts` draws them here and in the [scene reader](SCENE_READER.md).
- **What happens** and the parts that carry the scene come next: `SCENE_PLAN`. What happens and Goal are always there; the others only once they say something.
- **Details** holds the rest, `SCENE_DETAILS`, and a button for every part the plan does not have yet. Folded, it names what is in it.
- **How everyone is** has one entry for each person in the scene, with one form behind its pencil. It is how they are now, in the story's memory, not a note on this scene alone.

The parts are listed in `src/domain/story/scenePlan.ts`, in the same shape as those of an act or a sequence ([OUTLINE.md](OUTLINE.md)). To show a new planned field, add an entry there and its name to `SCENE_LABELS` in `src/config/storyFieldLabels.ts`. No code is shown: threads, secrets, facts and people go by name.

## What can be done with the scene

- A scene without text has one main button, **Write scene**. It stands in the header beside the plan, and on Text where the text will be.
- A scene with text has **Read**, **Audio** and **More**. What does not work for the scene is left out, not greyed.
- When the plan was changed after the text was written, a bar names the parts that changed. **Update the text** changes only what no longer fits, **Write again** starts over, and the cross keeps the text as it is.

## Files

| File | Holds |
| --- | --- |
| `src/views/writer/WriterView.tsx` | The page |
| `src/views/writer/WriterSceneStepper.tsx`, `WriterSceneActions.tsx` | The header |
| `src/views/writer/WriterWorkspaceBar.tsx` | Plan, Text, Side by side; the bar about a changed plan |
| `src/views/writer/WriterScenePlan.tsx` | The plan |
| `src/hooks/useScenePlan.ts` | Names for the plan's codes, the people in the scene, and saving |
| `src/domain/story/planParts.ts` | What a part of a plan is; shared with the Outline |
| `src/components/plan/PlanParts.tsx` | Draws the parts and opens their editors |
