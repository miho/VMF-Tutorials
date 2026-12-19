# Batch edits

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](../lessons/History.md) · [Next](../lessons/Nested.md)

**Preview** · Rename **Dusk** and select it. Subscribe on the playlist to refresh once with the final title. Import `Mihosoft.Vmf.Runtime` for `Edit`.

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk } };
using var sub = player.VmfChanges.AfterEdit(batch =>
{
    if (batch.Failure != null) return;
    Console.WriteLine($"{batch.Changes.Count} changes -> {player.CurrentTrack?.Title}");
});
player.Edit(() =>
{
    dusk.Title = "Afterglow";
    player.CurrentTrack = dusk;
});
```

After [C# setup](README.md#run-the-player), run [Edit.cs](../lessons/Edit.cs) from `start`.

```sh
dotnet run --project lessons -- 04b
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. The completion listener runs once for both. Move the rename just above the edit and run again. The batch now contains only the selection.

Use a [transaction](../lessons/History.md) for one undo step.
