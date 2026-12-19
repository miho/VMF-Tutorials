# Tutorial 04b · Batch edits and refresh once

[Java lessons](../README.md#java-lessons) · [Previous](../VMF-Tutorial-04/README.md) · [Next](../VMF-Tutorial-05/README.md)

**Preview** · Imagine a tree view of the document from [Tutorial 04](../VMF-Tutorial-04/README.md). Clicking **Publish** changes the document name and adds an appendix. When the first setter returns, the appendix is still missing. When should the tree redraw?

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
    System.out.printf("Refresh: %s (%s)%n",
            root.getName(), root.getChildren().get(0).getName());
});
```

The local listener prints each property as it changes. The second listener prints the properties together, then reads the finished tree. Its batch can include changes to contained nodes, too.

## Publish the document

```java
try {
    root.vmf().edit(() -> {
        root.setName("Published");
        root.getChildren().add(child);
    });
} finally {
    done.unsubscribe();
    live.unsubscribe();
}
```

The outermost `edit` on this root delivers one batch if anything changed. Recording is off throughout this example. For a single undo step, use the transaction from [04](../VMF-Tutorial-04/README.md).

## Run the lesson

With JDK 21, run `./gradlew run` from this directory. On Windows, use `.\gradlew.bat run`.

```text
Changed: name
Changed: children
Batch: [name, children]
Refresh: Published (Appendix)
```

> **Try it**
>
> Keep both writes and remove just the `root.vmf().edit(() -> {` and `});` lines around them. Both `Changed` lines remain. What happened to `Batch` and `Refresh`?

Try [the same idea in four languages](../start/java/edit.md), then explore [nested edits](../start/java/lessons/04c.md) and [what survives a failed edit](../start/java/lessons/04d.md).
