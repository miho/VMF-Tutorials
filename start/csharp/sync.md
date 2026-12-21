# Sync a document and its outline

[All topics](../../README.md#topics) · [Previous](../lessons/Protobuf.md) · [Next](../lessons/Conflict.md)

**Preview** · A document heading and an outline entry both have ID `h1` and start as **Draft**. Match them by ID and connect the heading’s title to the entry’s label.

[Try VMF Sync in the editor](https://miho.github.io/VMF-Tutorials/sync/). Drag **Review article** from **Editor** to **Writer**. Watch `Card.assignee` update `Step.owner`, then press **Undo**. **Transformation** shows the matched objects and the [TypeScript mapping](../../editor/mapping.ts). **Model JSON** compares both complete models.

[Model definition](../../VMF-Tutorial-21/src/main/vmf/eu/mihosoft/vmf/tutorial21/vmfmodel/Document.java) · [Sync.cs](../lessons/Sync.cs)

```csharp
var mapping = new SyncMapping<Heading, Entry>(
    doc, doc.Headings, Heading.Properties.Id, id => new Heading { Id = id },
    outline, outline.Entries, Entry.Properties.Id, id => new Entry { Id = id });
mapping.Field("title", Heading.Properties.Title, Entry.Properties.Label);

using var session = mapping.Open(Propagation.Both, Deletion.Reject);
heading.Title = "Introduction";
Console.WriteLine("Before flush: " + entry.Label);
var result = session.Flush();
if (!result.Ok) throw new InvalidOperationException(result.Issues[0].Code);
Console.WriteLine("Outline: " + entry.Label);

entry.Label = "Preface";
var reverse = session.Flush();
if (!reverse.Ok) throw new InvalidOperationException(reverse.Issues[0].Code);
Console.WriteLine("Document: " + heading.Title);
```

After [C# setup](README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 13
```

```text
Before flush: Draft
Outline: Introduction
Document: Preface
```

The first flush sends **Introduction** to the outline. The second brings **Preface** back to the document. Both models live in this process.

> **Try it**
>
> Move the label change above the first flush. Now the two editors disagree. [Resolve the conflict](../lessons/Conflict.md).
