# Sync a document and its outline

[All topics](../../README.md#topics) · [Previous](lessons/12.md) · [Next](lessons/13b.md)

**Preview** · A document heading and an outline entry both have ID `h1` and start as **Draft**. Match them by ID and connect the heading’s title to the entry’s label.

[Try VMF Sync in the editor](https://miho.github.io/VMF-Tutorials/sync/). Drag **Review article** from **Editor** to **Writer**. Watch `Card.assignee` update `Step.owner`, then press **Undo**. **Transformation** shows the matched objects and the [TypeScript mapping](../../editor/mapping.ts). **Model JSON** compares both complete models.

[Model definition](../../VMF-Tutorial-21/src/main/vmf/eu/mihosoft/vmf/tutorial21/vmfmodel/Document.java) · [sync.ts](sync.ts)

```typescript
const mapping = new SyncMapping(
    { root: doc, items: doc.headings, key: HeadingProperties.id, create: newHeading },
    { root: outline, items: outline.entries, key: EntryProperties.id, create: newEntry },
);
mapping.field("title", HeadingProperties.title, EntryProperties.label);

const session = mapping.open("both", "reject");
try {
    heading.title = "Introduction";
    console.log("Before flush:", entry.label);
    const result = session.flush();
    if (!result.ok) throw new Error(result.issues[0].code);
    console.log("Outline:", entry.label);

    entry.label = "Preface";
    const reverse = session.flush();
    if (!reverse.ok) throw new Error(reverse.issues[0].code);
    console.log("Document:", heading.title);
} finally {
    session.close();
}
```

After [TypeScript setup](README.md#run-the-player), run this from `start`.

```sh
npx tsc -p typescript
node build/js/typescript/sync.js
```

```text
Before flush: Draft
Outline: Introduction
Document: Preface
```

The first flush sends **Introduction** to the outline. The second brings **Preface** back to the document. Both models live in this process.

> **Try it**
>
> Move the label change above the first flush. Now the two editors disagree. [Resolve the conflict](lessons/13b.md).
