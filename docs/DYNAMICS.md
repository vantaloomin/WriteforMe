# Dynamics

How each character sees the others. Feelings run one way: Maren's view of Tomas and his of her are two records, stored on the story under `"<from>-><to>"`.

- **Choosing a pair:** the grid has a row for who feels and a column for whom it is about. The list holds the same pairs, for phones and long feelings. The page opens on the first pair that has a feeling.
- **An empty pair** asks for its feeling straight away.
- **Editing** a feeling keeps the pair's trust, tension and history, and files the change in the history as "Your edit".
- **Trust** shows only where the story set it. There is no default score.
- **Save as diagram** writes a Mermaid `.mmd` file.

| Part | Where |
| --- | --- |
| Which pair is shown, hand edits | `src/domain/story/relationshipEdits.ts` |
| The chosen pair, grid scroll edges | `src/hooks/useRelationshipMatrix.ts` |
| Page, grid, list, the pair's card | `src/views/relationships/` |
| Tests | `tests/unit/relationships-view.test.tsx` |

The page never copies a relationship into its own state. It keeps the two names and reads the rest from the story, so a pair stays current while a scene is being written.
