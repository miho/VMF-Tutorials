# Nested edits

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](../csharp/edit.md) · [Next](Failure.md)

**Preview** · Start a second edit while the first is still running. How many times does the title display refresh?

```csharp
var dusk = new Track { Title = "Dusk" };
using var sub = dusk.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"{batch.Changes.Count} changes -> {dusk.Title}"));
dusk.Edit(() =>
{
    dusk.Title = "Afterglow";
    dusk.Edit(() => dusk.Title = "Night");
});
```

After [C# setup](../csharp/README.md#run-the-player), run [Nested.cs](Nested.cs) from `start`.

```sh
dotnet run --project lessons -- 04c
```

```text
2 changes -> Night
```

Both scopes use the same root. The outer one delivers the batch. Move the inner edit below the outer one while still subscribed. You should see two batches of one change each.
