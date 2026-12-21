# Tutorial 21 · Sync a document and its outline

[All topics](../README.md#topics) · [Previous](../VMF-Tutorial-17b/README.md) · [Next](../start/java/lessons/13b.md)

**Preview** · A writer sees a heading called **Draft**. An outline editor sees a separate entry with the same label. If either editor renames it, how does the other find the right object?

[Try VMF Sync in the editor](https://miho.github.io/VMF-Tutorials/sync/). Drag **Review article** from **Editor** to **Writer**. Watch `Card.assignee` update `Step.owner`, then press **Undo**. **Transformation** shows the matched objects and the [TypeScript mapping](../editor/mapping.ts). **Model JSON** compares both complete models.

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial21/vmfmodel/Document.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial21/Main.java) · [Gradle dependency](build.gradle)

## Match the objects

The document owns `Heading` objects. The outline owns `Entry` objects. Both objects in this example have ID `h1`. The factories tell VMF how to create a missing counterpart.

```java
var mapping = new SyncMapping<Heading, Entry>(
        document, document.getHeadings(), Heading.Properties.id,
        id -> Heading.newBuilder().withId(id).build(),
        outline, outline.getEntries(), Entry.Properties.id,
        id -> Entry.newBuilder().withId(id).build());
mapping.field("title", Heading.Properties.title, Entry.Properties.label);
```

The last line connects two differently named properties. The ID stays the same when the words change.

## Rename from either editor

```java
try (var session = mapping.open(Propagation.BOTH, Deletion.REJECT)) {
    heading.setTitle("Introduction");
    System.out.println("Before flush: " + entry.getLabel());
    var result = session.flush();
    if (!result.ok()) throw new IllegalStateException(result.issues().toString());
    System.out.println("Outline: " + entry.getLabel());

    entry.setLabel("Preface");
    var reverse = session.flush();
    if (!reverse.ok()) throw new IllegalStateException(reverse.issues().toString());
    System.out.println("Document: " + heading.getTitle());
}
```

The first `flush()` carries the new title to the outline. The second carries the edited label back. Both models live in this process. Closing the session disconnects them.

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-21`. On Windows, use `.\gradlew.bat run`.

```text
Before flush: Draft
Outline: Introduction
Document: Preface
```

> **Try it**
>
> Move `entry.setLabel("Preface")` above the first `flush()`. Now both editors have changed the same field. Inspect `result.issues()`, then try [resolving a Sync conflict](../start/java/lessons/13b.md).
