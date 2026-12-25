# When a step does not pass its checks

The planning steps and the scene writer check their own work: is the answer whole and readable, does
it fit the plan, does the reviewer agree. A version that does not pass is repaired or written again
with the notes, at most three times (`RETRY_LIMITS.escalationMaxAttempts`).

## While it runs

Nothing pops up. The header and Live Progress name the step and the try. Each check writes one entry to
the Author's Log: what it looked at, what it found, and what was done about it ("It was written
again with these notes"). All of them go through `tryLog` in `src/pipeline/escalationLog.ts`, so they
read alike. Write no `logPipelineValidation` call of your own in an escalation gate.

## After the last try

- **On Autopilot** the last version that can be read is kept, with one notice that opens the log. When
  nothing can be read the run stops and says so.
- **Otherwise** the author is asked (`src/components/modals/InterventionModal.tsx`). The dialog shows
  what the checks found and the last version as text, and offers "Discard", "Try again" and "Keep
  it". For a scene, "Decide later" sets the question aside. "Discard" ends the step the way Stop
  does: quietly, with the story as it was. "Try again" starts over with everything the step was given.

`src/pipeline/escalationIntervention.ts` holds both. The dialog cannot be closed by Escape, because the
step waits for its answer.

## The words

- `tierWork(tierName)` in `src/config/pipelineSteps.ts` names the work ("the acts", "the scene
  plan"). A new tier gets a line there; `tests/unit/pipeline-steps.test.ts` fails without one.
- `readableDraft` and `plainFindings` in `src/domain/story/stepDraft.ts` turn a model's answer and a
  check's finding into text. The Author's Log uses the same two through `Findings.tsx`.
