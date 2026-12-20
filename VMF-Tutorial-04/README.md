# Tutorial 04 · Undo and redo on a live model

[All topics](../README.md#topics) · [Previous](../start/java/lessons/03c.md) · [Next](../VMF-Tutorial-04b/README.md)

A click on **Publish** renames the draft and adds an appendix. How can one Undo restore the draft and remove the appendix?

[Try it in the diagram editor](https://miho.github.io/VMF-Tutorials/editor/). Delete **Review article**, then undo. One action restores the step and all three connections. Undo again after moving a step to see both coordinates return together.

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial04/vmfmodel/Node.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial04/Main.java)

## Give the editor one history

Open the history when a document opens and close it with the editor. The limit of 100 counts user actions. VMF tracks ordinary setters and list changes automatically. Put both writes inside one `edit` to make Publish a single action.

```java
try (var history = UndoHistory.open(root, 100)) {
    root.vmf().edit(() -> {
        root.setName("Published");
        root.getChildren().add(child);
    });

    history.undo();
    history.redo();
}
```

Undo restores both the old name and the empty list. Redo puts the very same child back. Use the booleans from `canUndo()` and `canRedo()` to enable the toolbar buttons. The commands `undo()` and `redo()` return `APPLIED` on success, `EMPTY` when there is no step, or `STALE` when replay would overwrite a conflicting change.

## Try a different edit

Undo Publish again and rename the draft to **Revised**. That new action discards the redo branch. The editor never has to publish a transaction or start a recorder.

Use [edit completion](../VMF-Tutorial-04b/README.md) to refresh a tree view once per action. [Capture a transaction](../start/java/lessons/03c.md) when your tool needs the changes themselves. Use [a journal](../VMF-Tutorial-17/README.md) to replay changes against an independent checkpoint.

## Run the lesson

[Prepare the Java snapshot](../README.md#vmf-versions) once. With JDK 21, run `./gradlew run` from `VMF-Tutorial-04`. On Windows, use `.\gradlew.bat run`.

```text
After the edit: Published (children: 1)
After undo: Draft (children: 0)
After redo: Published (children: 1)
Same child instance: true
Redo available after a new edit: false
```

> **Try it**
>
> Move the appendix insertion outside `edit`. What does the first Undo leave on the document?
