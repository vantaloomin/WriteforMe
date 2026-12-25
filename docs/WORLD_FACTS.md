# Facts about the world

The **World** page lists what the story keeps to: rules, places, groups, customs. The **Memory** page searches the same facts. Both call one of them a *fact*; the code calls it a `CanonEntry` (see `UNIFIED_MEMORY.md`).

## What a card says

The name, one quiet line, and the text (`src/components/cards/LoreCard.tsx`). The quiet line is built by `canonFacts` in `src/domain/memory/canonEntryText.ts` and holds only what is out of the ordinary:

| Shown | When |
| --- | --- |
| The kind: Rule, Place, Group, Custom, History, Trait, Status quo | It is not General |
| Edited by you | A person reworded it |
| Added by you | It was typed on the World page |
| From Scene 1.4 | It was found in a written scene |
| From Harbour notes | It came from a document or lorebook of that name |
| True from Scene 2.3 | It is not true from the start of the story |

A fact planned with the story and true from its first page says none of this.

The opening situation is stored in parts with topics like `Status Quo — Rules and norms (2)`. The mark in front is how the prompts find it, so the page shows the heading alone and `renamedTopic` puts the mark back after a rename. Paragraphs about the same thing that follow each other are kept in one part up to 900 characters.

## Changing one

The pencil opens one form with the name, the text, the kind and the scene it is true from; Delete is in the same form, on the far left. The form is `useCanonEditors` in `src/hooks/useCanonEditors.ts`. "True from" holds a `sequence.scene` coordinate, the same as everywhere else in memory.

A fact whose name or text a person changed becomes the writer's own (`authority: 'user_canon'`, `user_edited: true`), so no later scene can replace it.

## Bringing facts in

**Import** takes documents and lorebooks, one or many, and dropping files on the page does the same. `lorebookIn` in `src/services/documents/cardFiles.ts` tells them apart; the facts are made in `src/domain/lore/worldFacts.ts`. A file that cannot be read says so and does not stop the others.

## Searching

The Memory page asks with the same search the writer uses while drafting (`LORE_SEARCH.md`). Scores are shown in inspector mode only. **Rebuild the search** reads every fact again; it is needed after a change of embedding model.
