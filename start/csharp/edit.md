# Batch edits and refresh once

[All topics](../../README.md#topics) · [Previous](../lessons/History.md) · [Next](../lessons/Nested.md)

**Preview** · Clicking **Publish** renames the draft and adds an appendix. When the name changes, the appendix is still missing. When should the tree redraw? Import `Mihosoft.Vmf.Runtime` for `Edit`.

[Move a step in the diagram editor](https://miho.github.io/VMF-Tutorials/editor/). The drag previews a position. Releasing it changes both coordinates inside one edit. The canvas, outline and inspector refresh together after the edit.

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Edit.cs](../lessons/Edit.cs)

```csharp
var root = new Node { Name = "Draft" };
var child = new Node { Name = "Appendix" };

var changes = root.VmfChanges;
using var live = changes.AddLocalListener(c => Console.WriteLine("Changed: " + c.PropertyName));
using var done = changes.AfterEdit(batch =>
{
    if (batch.Failure != null) return;
    var names = batch.Changes.Select(c => c.PropertyName);
    Console.WriteLine($"Batch: [{string.Join(", ", names)}]");
    Console.WriteLine($"Refresh: {root.Name} (children: {root.Children.Count})");
});
using var history = UndoHistory.Open(root, 100);
root.Edit(() =>
{
    root.Name = "Published";
    root.Children.Add(child);
});
history.Undo();
history.Redo();
```

The outermost `Edit` groups both writes into one batch and one [undo step](../lessons/History.md). Undo and Redo each open their own edit. The completion listener counts the children so it can also draw the empty draft after Undo.

After [C# setup](README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04b
```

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

The local listener sees only writes to the root. The batch can also include changes to contained nodes. During Undo, C# reports the appendix's `parent` change to the document as it detaches. Each action still refreshes the tree once.

An ordinary edit keeps applied writes if the body throws. A later undo is visible to listeners. Use `AtomicEdit` on this tree to roll back a failed action before any notification. [Try a failing publish and compare undo with rollback](../lessons/Failure.md).

> **Try it**
>
> Remove the history and its Undo and Redo calls. Keep the edit and both listeners. How many times does Publish refresh the tree?
