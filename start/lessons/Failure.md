# What survives a failed edit?

[All topics](../../README.md#topics) · [Previous](Nested.md) · [Next](Traverse.md)

**Preview** · The draft has already been renamed when loading the appendix fails. What will the tree show after the error?

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Failure.cs](Failure.cs)

```csharp
var root = new Node { Name = "Draft" };

using var done = root.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"Failed: {batch.Failure != null}"));
try
{
    root.Edit(() =>
    {
        root.Name = "Published";
        throw new InvalidOperationException("Missing appendix");
    });
}
catch (InvalidOperationException)
{
    Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
}
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04d
```

```text
Failed: True
Published (children: 0)
```

The completion listener sees the failure first. The caller catches the error with the new name still in place.

> **Try it**
>
> Throw before the rename. An empty edit sends no batch.
