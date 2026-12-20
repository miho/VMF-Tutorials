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
Console.WriteLine("Can undo the saved rename: " + saved.CanUndo);
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 03c
```

```text
Recorded: Draft -> Published
Now: Revised
Can undo the saved rename: False
```

The saved transaction keeps the first rename even after the recorder closes. It expects **Published** before it can undo that change. The document now says **Revised**, so `saved.CanUndo` is false. An editor that needs to undo the most recent rename can use [UndoHistory](History.md) to track both steps.

> **Try it**
>
> Include the second rename in the same capture. Which two changes do you see?
