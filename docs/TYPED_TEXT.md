# What the author types is kept

Closing something, pressing Escape or going to another page never throws typed text away.

| Where | What happens |
| --- | --- |
| A scene's text (Edit on the Manuscript) | Saved as the author pauses, and when they leave the scene or the page. Ending the edit offers Undo. |
| A scene's plan (Edit on the Blueprint) | Saved when they leave the scene or the page. Cancel still throws it away. |
| One field in the large box (`EditModal`) and forms (`StudioFormModal`) | Closing with changes asks: Discard, Keep editing or Save. Closing without changes does not ask. |

A box emptied to be typed in again is not saved until the edit ends, so a pause does not leave a
scene without text.

## What a model or a move changes

- **Patch Prose** keeps a restore point, marks what it changed with the Writer's Edits switch, and
  its message has Undo. It changes that one scene in the story as it is when the call comes back,
  so work done meanwhile stays.
- **Moving a scene** in the outline or on the Story Board can be undone from its message. A moved
  scene that is already written is marked "Moved since it was written"; Patch Prose then changes
  only what no longer follows from its new neighbours.
- Older versions are under History on the Overview: see [RESTORE_POINTS.md](RESTORE_POINTS.md).

## Where the code is

- `src/hooks/useProseEditor.ts`: the scene's text. `src/hooks/useOnLeave.ts`: the last action
  when a scene or page is left.
- `locateScene` in `src/domain/story/sceneEditing.ts`: Autopilot can put scenes before the open
  one, so a late save looks up where the scene is now.
- `src/components/modals/UnsavedQuestion.tsx`: the question, for any dialog that holds text.
- `tests/unit/prose-editor.test.tsx`.
