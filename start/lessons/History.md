# Undo and redo a publication

[All topics](../../README.md#topics) · [Previous](Record.md) · [Next](../csharp/edit.md)

Clicking **Publish** renames a draft and adds an appendix. Group both changes in one edit. Can one undo restore the draft and remove the appendix?

[Model definition](../../VMF-Tutorial-04/src/main/vmf/eu/mihosoft/vmf/tutorial04/vmfmodel/Node.java) · [History.cs](History.cs)

```csharp
var root = new Node { Name = "Draft" };
var child = new Node { Name = "Appendix" };

using var history = UndoHistory.Open(root, 100);
root.Edit(() =>
{
    root.Name = "Published";
    root.Children.Add(child);
});

history.Undo();
Console.WriteLine($"Undo: {root.Name} (children: {root.Children.Count})");
history.Redo();
Console.WriteLine($"Redo: {root.Name} (children: {root.Children.Count})");
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04
```

```text
Undo: Draft (children: 0)
Redo: Published (children: 1)
```

Open one history for the lifetime of the document. Ordinary writes automatically become undo steps. The outer edit groups the rename and insertion into one step. The limit of 100 counts steps. After Undo, a new edit discards the redo branch.

> **Try it**
>
> Check whether redo restores the original child instance. For one screen refresh, [batch the edits](../csharp/edit.md).
