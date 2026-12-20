# Undo and redo a publication

[All topics](../../README.md#topics) · [Previous](Record.md) · [Next](../csharp/edit.md)

Clicking **Publish** renames a draft and adds an appendix. Record both changes as one command. Can one undo restore the draft and remove the appendix?

[Model definition](../../VMF-Tutorial-04/src/main/vmf/eu/mihosoft/vmf/tutorial04/vmfmodel/Node.java) · [History.cs](History.cs)

```csharp
var root = new Node { Name = "Draft" };
var child = new Node { Name = "Appendix" };

var changes = root.VmfChanges;
changes.Start();
changes.StartTransaction();
root.Name = "Published";
root.Children.Add(child);
var command = changes.PublishTransaction() ?? throw new InvalidOperationException();
changes.Stop();

if (!command.Undo()) throw new InvalidOperationException("Cannot undo");
Console.WriteLine($"Undo: {root.Name} (children: {root.Children.Count})");
if (!command.Redo()) throw new InvalidOperationException("Cannot redo");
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

The transaction groups both writes. Stop recording before undoing. A later edit can invalidate the command, so check the return value.

> **Try it**
>
> Check whether redo restores the original child instance. For one screen refresh, [batch the edits](../csharp/edit.md).
