# Record changes

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Select.md) · [Next](History.md)

Record just the first rename. Change the title again after recording stops, then inspect the history and the live track.

```csharp
var dusk = new Track { Title = "Dusk" };
var changes = dusk.VmfChanges;
changes.Start();
dusk.Title = "Afterglow";
changes.Stop();
dusk.Title = "Night";
Console.WriteLine($"Recorded: {changes.History.Count}");
Console.WriteLine($"Now: {dusk.Title}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Record.cs](Record.cs) from `start`.

```sh
dotnet run --project lessons -- 03c
```

```text
Recorded: 1
Now: Night
```

Move the stop call below the second rename. The count becomes two while the final title stays the same.
