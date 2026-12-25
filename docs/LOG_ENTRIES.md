# Entries in the Author's Log

The list is for finding an entry, the window is for reading it. A row
(`src/views/logs/LogsEntryRow.tsx`) says what ran, for which step, what it used and how long it
took. It mentions a status only when that is news: "Failed" with the reason, "Stopped", "3 tries",
or a turning mark while the call runs. The model is named when more than one ran. A pause is one
line and does not open.

A press on a row opens the entry (`src/components/modals/LogDetailModal.tsx`). The arrows step
through the entries that were in view, so a filtered list can be read one by one, and the picked
tab is kept while stepping. The All steps tab of Live Progress opens the same window.

| Tab | Holds |
| --- | --- |
| Answer | What came back. |
| Thinking | The model's thinking, when it sent any. |
| Prompt | The system prompt as sent, and the prompt. |
| Details | Service, model, limits, tokens, cache, cost, and every failed try. |

A failed call starts with why it failed and what to do about it, above the tabs' text. A check has
one text, its findings, and no tabs. "Copy" takes the part in view, "Copy everything" and the
download take the whole entry as text.

## Where it comes from

`src/domain/story/logEntryView.ts` turns a stored entry into what is shown: `logCallName`,
`logStatus`, `logFailureReason`, `logTabs` and `logFacts`. The list, the window and the text export
(`logFormatter.ts`) all read it, so change the wording there and nowhere else.

- `logCallName` drops the numbering of the code: "Scene Reviewer (Attempt 2/3)" reads "Scene
  Reviewer (try 2 of 3)". The stored name stays as it is, because `mapLogNameToStepId` and the
  usage table match on it; Details lists it as "Name in the code".
- `errors` on an entry holds texts or `{ attempt, timestamp, error }`. Read them with
  `logErrorText`, never with `String()`.
- A call that was still running when the app closed is stored as `pending`.
  `settleInterruptedCalls` marks it as failed when the log is loaded.
- The JSON export is the stored entries, untouched.
