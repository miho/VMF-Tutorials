# Batch edits and refresh once

[All topics](../../README.md#topics) · [Previous](../lessons/History.md) · [Next](../lessons/Nested.md)

**Preview** · Clicking **Publish** renames the draft and adds an appendix. When the name changes, the appendix is still missing. When should the tree redraw? Import `Mihosoft.Vmf.Runtime` for `Edit`.

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Edit.cs](../lessons/Edit.cs)

```csharp
var root = new Node { Name = "Draft" };
var child = new Node { Name = "Appendix" };

var changes = root.VmfChanges;
using var live = changes.AddListener(c => Console.WriteLine("Changed: " + c.PropertyName));
using var done = changes.AfterEdit(batch =>
{
    if (batch.Failure != null) return;
    var names = batch.Changes.Select(c => c.PropertyName);
    Console.WriteLine($"Batch: [{string.Join(", ", names)}]");
    Console.WriteLine($"Refresh: {root.Name} ({root.Children[0]!.Name})");
});
root.Edit(() =>
{
    root.Name = "Published";
    root.Children.Add(child);
});
```

After [C# setup](README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04b
```

```text
Changed: name
Changed: children
Batch: [name, children]
Refresh: Published (Appendix)
```

The local listener sees each write to the root. The completion listener redraws the finished tree once. Recording is off. An open [undo history](../lessons/History.md) uses the same edit as one step.

> **Try it**
>
> Run both writes outside the edit. Which lines disappear?
