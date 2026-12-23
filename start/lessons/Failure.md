# What survives a failed edit?

[All topics](../../README.md#topics) · [Previous](Nested.md) · [Next](Traverse.md)

**Preview** · Publish renames the draft and adds an appendix. Then the approval check fails. Which changes will the reader see?

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Failure.cs](Failure.cs)

```csharp
var root = new Node { Name = "Draft" };
var appendix = new Node { Name = "Appendix" };
var failure = new InvalidOperationException("Missing approval");
void Publish()
{
    root.Name = "Published";
    root.Children.Add(appendix);
    throw failure;
}
using var done = root.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"Failed: {batch.Failure != null}"));
using var history = UndoHistory.Open(root);
try
{
    root.Edit(Publish);
}
catch (InvalidOperationException ex) when (ex == failure)
{
    Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
}
history.Undo();
Console.WriteLine($"After undo: {root.Name} (children: {root.Children.Count})");

try
{
    root.AtomicEdit(Publish);
}
catch (InvalidOperationException ex) when (ex == failure)
{
    Console.WriteLine($"After rollback: {root.Name} (children: {root.Children.Count})");
    Console.WriteLine($"Can redo: {history.CanRedo}");
}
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
After rollback: Draft (children: 0)
Can redo: True
```

**Why are there only two `Failed` lines?** `root.Edit(Publish)` groups the rename and insertion. Both take effect immediately. The approval check fails, so the first batch reports failure. Undo restores the draft and sends the second batch. The history now offers redo.

Run the same action with `root.AtomicEdit(Publish)`. The body sees the appendix. When the error escapes, VMF restores the name, child list and parent link before notifying anyone. The failed attempt contributes no batch, undo step or journal operation. Redo still works.

Both calls group a successful publish into one undo step with history open. Use the atomic form when a later check can reject the whole action. It already groups the changes. Keep the body synchronous. A listener error after commit leaves the changes in place.

This snapshot supports ordinary generated trees like `Node`. Declarations with maps, sets or two-way references are rejected before the atomic body runs. VMF tracks model writes without copying the entire tree. Send messages or write files only after the edit succeeds. [See the supported model types and guarantees](https://github.com/miho/VMF/blob/main/docs/observing-models.md#edit-and-rollback).

> **Try it**
>
> Move the approval check before the first write. The ordinary edit is now empty, so it sends no batch and adds no undo step.
