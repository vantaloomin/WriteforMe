# Story Ideas

New Story offers a **Story Ideas** dialog under the Concept field. Opening it deals 6 distinct premise cards built from guided genre, mood, theme, author-voice, and dramatic-hook matching.

## How an idea is built

1. **Genre and sub-genre:** Picks a primary genre (or uses the writer's Genre filter) and a sub-genre, allowing a 10% guided cross-genre blend with related genres.
2. **Themes and mood:** Rolls 1–2 themes and a primary mood + shade weighted toward the genre's affinity profile (`PREMISE_GUIDE`).
3. **Genre-gated, theme-weighted hook:** Filters `PREMISE_HOOKS` to dramatic situations compatible with the primary genre or sub-genre parent, then weights candidates toward the rolled theme groups so the situation fits both the world's rules and its thematic focus.
   Moods and hooks that clash with the sub-genre are left out first, using the fit table below.
4. **Hook-anchored title:** Combines each hook's concrete anchor noun and motif phrase with genre-tuned title frames and mood shades (`src/domain/story/premiseTitles.ts`), deduplicated across the 6 cards.
5. **Authorial triangulation and lens:** Picks two published author influences matching the genre/sub-genre, plus a long-form POV and tense (First person, Third-person limited, Multiple third-person limited, Multiple first-person, or Third-person omniscient; Past or Present).

## Fit table

A genre is too coarse to match a hook: both a Serial Killer Thriller and a Techno-Thriller are thrillers, but only one suits a grieving synthetic mind. `src/config/premiseFit.json` records, for each of the 828 sub-genres, which of the 109 hooks and 32 moods do not suit it. The generator reads it; nothing is sent to a model while the app runs.

- Two decision models scored every pair once and the scores were averaged. Hooks below 0.45 and moods below 0.30 are marked as misfits, about 36% and 10% of all pairs (15% of the hooks its own genre allows).
- In a blind reading of 100 ideas dealt with and 100 without the table, clashing ideas fell from 23 to 8. The labels were one reader's judgement.
- A pair the table does not know counts as a fit, so a new hook or sub-genre works before it is judged. A unit test then asks for a rebuild.
- If a deal has already used every fitting hook, a fresh loose one is dealt instead of a repeat (about 1 in 1,500 cards, Erotica only).

After adding or changing a sub-genre, hook or mood, run `OPENROUTER_API_KEY=... node scripts/build-premise-fit.mjs`. It judges only what is missing, for about a cent per addition; `--check` lists the gap for free and `--all` starts over for about $0.40. It identifies a hook by its motif phrase, so motifs must be unique.

## Guardrails

- **Batch uniqueness:** All 6 dealt cards use distinct sub-genres, hooks, and lead authors; unfiltered deals spread across distinct primary genres.
- **Content Dial:** Unfiltered deals exclude `Erotica` and extreme splatter sub-genres unless the Content Dial is set to `Unflinching`. When set to `Restrained`, `Erotica` is omitted from the Genre filter and `Steamy` moods are suppressed.
- **Young casts:** Sub-genres led by children or teenagers (`PREMISE_YOUNG_CAST_SUBGENRES`) are never dealt as `Erotica` or with a `Steamy` or `Romantic` mood, and sexual ideas never take a childhood theme or a pupil hook. The rules are in `src/domain/story/premiseAgeRules.ts`; add a new school or teen sub-genre, theme or hook to the matching list in `premiseTaxonomy.ts`.
- **Audio Drama:** When Writing Mode is `Audio Drama`, prose POV and tense are omitted from both the cards and the populated Author's Note.

## What picking a card fills

Selecting a card closes the dialog and populates three editable fields on New Story. If any of them held text, a message with **Undo** brings it back (`src/hooks/useIdeaPick.ts`); Undo is refused once the fields have been changed since.

- **Story Title:** Genre-framed title anchored to the premise's hook.
- **Concept:** Mood, sub-genre, themes, and the dramatic situation hook.
- **Author's Note:** Tone/mood shades, narrative lens (when not Audio Drama), and the paired authorial voice with concise craft notes.

## Code

- `src/config/premiseTaxonomy.ts`, `src/config/premiseAuthors.ts`, `src/config/premiseHooks.ts`
- `src/config/premiseFit.json` (generated), `src/domain/story/premiseFit.ts`, `scripts/build-premise-fit.mjs`
- `src/domain/story/premiseGenerator.ts`, `src/domain/story/premiseTitles.ts`, `src/domain/story/premiseAgeRules.ts`
- `src/views/setup/StoryIdeaPicker.tsx`, `src/views/setup/SetupView.tsx`
- `tests/unit/domain-premise-generator.test.ts`, `tests/unit/views-story-idea-picker.test.tsx`
