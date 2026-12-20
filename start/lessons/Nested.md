# Nest an edit inside another

[All topics](../../README.md#topics) · [Previous](../csharp/edit.md) · [Next](Failure.md)

**Preview** · The publish action renames the draft. A helper adds an appendix inside its own edit on the same document. How many times does the tree refresh?

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Nested.cs](Nested.cs)

```csharp
var root = new Node { Name = "Draft" };

using var done = root.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"Refresh: {root.Name} ({batch.Changes.Count} changes)"));
root.Edit(() =>
{
    root.Name = "Published";
    root.Edit(() => root.Children.Add(new Node { Name = "Appendix" }));
});
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04c
```

```text
Refresh: Published (2 changes)
```

The outer edit delivers one batch when it finishes.

> **Try it**
>
> Move the inner edit just after the outer edit, keeping the listener active. Count the refreshes.
