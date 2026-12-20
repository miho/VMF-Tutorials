# Undo and redo a publication

[All topics](../../README.md#topics) · [Previous](Record.md) · [Next](../csharp/edit.md)

Clicking **Publish** renames a draft and adds an appendix. Group both changes in one edit. Can one undo restore the draft and remove the appendix?

[Try it in the diagram editor](https://miho.github.io/VMF-Tutorials/editor/). Delete **Review article**, then undo. One action restores the step and all three connections. Undo again after moving a step to see both coordinates return together.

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
Console.WriteLine($"Same child instance: {ReferenceEquals(root.Children[0], child)}");

history.Undo();
root.Name = "Revised";
Console.WriteLine($"Redo available after a new edit: {history.CanRedo}");
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04
```

```text
Undo: Draft (children: 0)
Redo: Published (children: 1)
Same child instance: True
Redo available after a new edit: False
```

Open one history for the lifetime of the document. Ordinary writes automatically become undo steps. The outer edit groups the rename and insertion into one step. The limit of 100 counts steps. After Undo, a new edit discards the redo branch.

Use the booleans `CanUndo` and `CanRedo` to enable the toolbar buttons. The commands `Undo()` and `Redo()` return `Applied` on success, `Empty` when there is no step, or `Stale` when replay would overwrite a conflicting change. For one screen refresh per action, [batch the edits](../csharp/edit.md).

> **Try it**
>
> Move the appendix insertion outside the edit. What does the first Undo leave on the document?
