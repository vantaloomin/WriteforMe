# A stopped creation

Create Story makes the cast and world, interviews each character, and plans the story arc. Pressing Stop, or an error, in the middle used to leave a story that looked finished and said nowhere what was missing.

- **Nothing there yet:** the Overview opens with "No cast or world yet" and Create Cast & World, which starts over.
- **The cast is there:** the Overview keeps the list of steps with what is done, and **Go on** makes the rest: the interviews that are missing, then the arc. Each interview is kept as it comes in.
- Once there is an arc, or acts, the list is gone. A character who still has no interview gets one before their first scene, as before.

Going on never changes a field the author wrote or locked.

## Code

| Path | Holds |
| --- | --- |
| `src/views/dashboard/DashboardInitializationBanner.tsx` | The list and its button |
| `src/domain/cast/interviews.ts` | Who has been interviewed |
| `src/pipeline/finishCreation.ts` | The step behind Go on |
| `src/pipeline/castInterviews.ts` | Puts an interview into the cast |

Tests: `tests/unit/finish-creation.test.tsx`.
