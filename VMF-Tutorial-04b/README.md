# Tutorial 04b · Batch edits and refresh once

[All topics](../README.md#topics) · [Previous](../VMF-Tutorial-04/README.md) · [Next](../start/java/lessons/04c.md)

**Preview** · Imagine a tree view of the document from [Tutorial 04](../VMF-Tutorial-04/README.md). Clicking **Publish** changes the document name and adds an appendix. When the first setter returns, the appendix is still missing. When should the tree redraw?

[Move a step in the diagram editor](https://miho.github.io/VMF-Tutorials/editor/). The drag previews a position. Releasing it changes both coordinates inside one edit. The canvas, outline and inspector refresh together after the edit.

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial04b/Main.java)

## Listen to the same document twice

```java
Node root = Node.newBuilder().withName("Draft").build();
Node child = Node.newBuilder().withName("Appendix").build();
var changes = root.vmf().changes();

var live = changes.addLocalListener(change ->
        System.out.println("Changed: " + change.propertyName()));
var done = changes.afterEdit(batch -> {
    if (batch.failure().isPresent()) return;
    var names = batch.changes().stream().map(c -> c.propertyName()).toList();
    System.out.println("Batch: " + names);
    System.out.printf("Refresh: %s (children: %d)%n",
            root.getName(), root.getChildren().size());
});
```

The local listener prints each change to the root. The completion listener reads the finished tree once per action. It counts the children so it can also draw the empty draft after Undo.

## Publish, undo and redo

```java
try (var history = UndoHistory.open(root, 100)) {
    root.vmf().edit(() -> {
        root.setName("Published");
        root.getChildren().add(child);
    });
    history.undo();
    history.redo();
} finally {
    done.unsubscribe();
    live.unsubscribe();
}
```

The outermost `edit` groups both writes into one batch and one [undo step](../VMF-Tutorial-04/README.md). Undo and Redo each open their own edit. Keep the listeners subscribed for all three actions.

## Run the lesson

[Prepare the Java snapshot](../README.md#vmf-versions) once. With JDK 21, run `./gradlew run` from `VMF-Tutorial-04b`. On Windows, use `.\gradlew.bat run`.

```text
Changed: name
Changed: children
Batch: [name, children]
Refresh: Published (children: 1)
Changed: children
Changed: name
Batch: [parent, children, name]
Refresh: Draft (children: 0)
Changed: name
Changed: children
Batch: [name, children]
Refresh: Published (children: 1)
```

The batch can also include changes to contained nodes. During Undo, Java reports the appendix's `parent` change to the document as it detaches. The local listener sees only `children` and `name`. Each action still refreshes the tree once.

The next example adds an approval rule and a rule that titles a single contained cover. A rule registered with `root.vmf().changes().maintain("name", rule)` writes the dependent value before listeners run. The delegated query `root.hasApproval()` can read that value inside the edit. The command chooses when to check the result with `root.vmf().content().requireValid()`.

An ordinary edit keeps applied writes if the body throws. A later undo is visible to listeners. Use `root.vmf().atomicEdit(publish)` when an approval check can reject the action. That restores the tree, page numbers, tags and both ends of the featured section link before any notification. [Try a failing publish and compare undo with rollback](../start/java/lessons/04d.md).

> **Try it**
>
> Remove the history and its Undo and Redo calls. Keep the edit and both listeners. How many times does Publish refresh the tree?

Explore [nested edits](../start/java/lessons/04c.md) and [what survives a failed edit](../start/java/lessons/04d.md).
