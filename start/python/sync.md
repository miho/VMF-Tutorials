# Sync a document and its outline

[All topics](../../README.md#topics) · [Previous](lessons/12.md) · [Next](lessons/13b.md)

**Preview** · A document heading and an outline entry both have ID `h1` and start as **Draft**. Match them by ID and connect the heading’s title to the entry’s label.

[Try VMF Sync in the editor](https://miho.github.io/VMF-Tutorials/sync/). Drag **Review article** from **Editor** to **Writer**. Watch `Card.assignee` update `Step.owner`, then press **Undo**. **Transformation** shows the matched objects and the [TypeScript mapping](../../editor/mapping.ts). **Model JSON** compares both complete models.

[Model definition](../../VMF-Tutorial-21/src/main/vmf/eu/mihosoft/vmf/tutorial21/vmfmodel/Document.java) · [sync.py](sync.py)

```python
mapping = SyncMapping(
    doc, doc.headings, HeadingProperties.id, lambda key: Heading(id=key),
    outline, outline.entries, EntryProperties.id, lambda key: Entry(id=key),
)
mapping.field("title", HeadingProperties.title, EntryProperties.label)

with mapping.open("both", "reject") as session:
    heading.title = "Introduction"
    print("Before flush:", entry.label)
    result = session.flush()
    if not result.ok:
        raise ValueError(result.issues)
    print("Outline:", entry.label)

    entry.label = "Preface"
    reverse = session.flush()
    if not reverse.ok:
        raise ValueError(reverse.issues)
    print("Document:", heading.title)
```

After [Python setup](README.md#run-the-player), run this from `start`. On Windows replace `.venv/bin/python` with `.\.venv\Scripts\python.exe`.

```sh
.venv/bin/python python/sync.py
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
