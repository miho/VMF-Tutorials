# Capture one edit for inspection

[All topics](../../README.md#topics) · [Previous](Index.md) · [Next](History.md)

A tool wants to inspect the first of two renames. Save the change to **Published**, then rename the document to **Revised**.

[Model definition](../../VMF-Tutorial-04/src/main/vmf/eu/mihosoft/vmf/tutorial04/vmfmodel/Node.java) · [Record.cs](Record.cs)

```csharp
var root = new Node { Name = "Draft" };
var saved = ChangeRecorder.Capture(root, () => root.Name = "Published");
root.Name = "Revised";

foreach (var change in saved.Changes)
    Console.WriteLine($"Recorded: {change.OldValue} -> {change.NewValue}");
Console.WriteLine("Now: " + root.Name);
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 03c
```

```text
Recorded: Draft -> Published
Now: Revised
```

The saved transaction retains the first change and its old and new names. It remains available when the recorder closes. For an editor with Undo and Redo buttons, open an `UndoHistory` instead.

> **Try it**
>
> Include the second rename in the same capture. Which two changes do you see?
