# What survives a failed edit?

[All topics](../../README.md#topics) · [Previous](Nested.md) · [Next](Traverse.md)

**Preview** · Publish renames the draft and adds an appendix. Then the approval check fails. Which changes will the reader see?

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Failure.cs](Failure.cs)

```csharp
var root = new Node { Name = "Draft" };
var appendix = new Node { Name = "Appendix" };
using var done = root.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"Failed: {batch.Failure != null}"));
using var history = UndoHistory.Open(root);
try
{
    root.Edit(() =>
    {
        root.Name = "Published";
        root.Children.Add(appendix);
        throw new InvalidOperationException("Missing approval");
    });
}
catch (InvalidOperationException ex) when (ex.Message == "Missing approval")
{
    Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
}
history.Undo();
Console.WriteLine($"After undo: {root.Name} (children: {root.Children.Count})");
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04d
```

```text
Failed: True
Published (children: 1)
Failed: False
After undo: Draft (children: 0)
```

The first `Failed` line comes from the completion listener. `root.Edit` groups the two live writes. It keeps both when the body throws. The explicit undo restores the draft in one step and sends a second batch. On a root with a journal binding, a recorder can capture both actions. Publish frames separately.

An atomic edit would have to restore the name, list and parent link silently when the body fails. A listener may already have seen the appendix appear. Calling undo cannot retract that notification or recover an earlier redo branch.

Only TypeScript and Python currently provide rollback blocks. In C#, check approval before writing if a failed check must leave the live model untouched.

Neither grouping nor the rollback block requires a full copy of the model. Keep the action synchronous. VMF cannot undo an external side effect such as sending a message. [Compare the guarantees across languages](https://github.com/miho/VMF/blob/main/docs/observing-models.md#edit-and-rollback).

> **Try it**
>
> Move the approval check before the first write. An empty edit sends no batch and adds no undo step.
