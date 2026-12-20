# Which edits made it into the history?

[All topics](../../README.md#topics) · [Previous](Index.md) · [Next](History.md)

Rename the document twice. Stop recording after **Published**. Will **Revised** appear in the history, on the document, or both?

[Model definition](../../VMF-Tutorial-04/src/main/vmf/eu/mihosoft/vmf/tutorial04/vmfmodel/Node.java) · [Record.cs](Record.cs)

```csharp
var root = new Node { Name = "Draft" };
var changes = root.VmfChanges;
changes.Start();
root.Name = "Published";
changes.Stop();
root.Name = "Revised";

foreach (var change in changes.History)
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

Stopping the recorder leaves the document editable. The first change still holds both the old name and the new one.

> **Try it**
>
> Move the stop call below the second rename. Which line appears in the history?
