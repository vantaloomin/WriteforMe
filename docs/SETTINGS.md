# Settings

Six tabs, named in `src/config/settingsTabs.ts`. Name a tab by its label from there, also when another
page points to it. The ids (`pipeline`, `danger`) are stored, so they stay.

| Tab | Holds |
| --- | --- |
| **Models** | The AI service and its key, the model, how long it may think, pictures |
| **Writing** | What is checked, what else is done for a scene, Autopilot, lenses, the slop audit |
| **Prompts** | The text of each step's instructions (`docs/EDITABLE_PROMPTS.md`) |
| **Audio** | Voices and recording |
| **Appearance** | Colours, sizes, fonts (`docs/APPEARANCE_SIZE.md`) |
| **Data** | Backup, reset, delete |

## Order

What most authors change comes first, and what one in a hundred needs comes last. On Writing that is:

1. The checks, on the Off / Flag / Auto-fix scale (`docs/CHECK_MODES.md`), and the real names for the planner.
2. The steps that cost time and money for better text.
3. Autopilot: where it pauses and what a run may use (`docs/AUTOPILOT_LIMITS.md`).
4. Lenses, with the author's own.
5. The slop audit. Its lists are folded; a search opens the ones that have the word.
6. The Antigravity bridge, for developers.

## A row

`SettingRow` in a `SettingGroup` (`src/components/common/SettingRow.tsx`): the name on the left, the
control on the right.

- The help line says what the setting costs or changes, in one or two sentences. Leave it out when the name
  says it all. For a check it says what the chosen state does, and Off has none.
- The help line is read out with a `Switch` or `ChoiceBar` in the row (`useSettingHelp`). Another control
  takes it with `aria-describedby={useSettingHelp()}`.
- A setting works by itself. If another one decides whether it does anything, the help line says so, as the
  slop audit does when the Reviewer is not on Auto-fix.
- A group has a title only where its rows do not say by themselves what they are about ("Pause" needs
  "Autopilot" over it, "Reviewer" needs nothing).
- What can be lost sits at the far left of the last row, in red, and asks first.

## The slop lists

`slopListGroups` (`src/domain/slop/slopListGroups.ts`) turns the registry into Phrases, Names and places, and
Patterns. The author's own words (`CUSTOM_SLOP_LIST`) stand above them, because they are the one list that
starts empty. In any list the words the author added come first. A rule that counts over many lines
(`density`) has no Auto-fix, because no one sentence can be rewritten to meet it. "Restore the lists"
(`withDefaultSlopLists`) leaves the author's own words, em dashes and every other setting alone.
The `note` of a list is for the model that rewrites a find and is not shown.
