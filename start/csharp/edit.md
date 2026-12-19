# Batch edits in C#

[First project](../README.md) · [Java](../java/edit.md) · **C#** · [TypeScript](../typescript/edit.md) · [Python](../python/edit.md)

**Preview** · Rename a track and select it. Subscribe on the playlist so `AfterEdit` sees both writes and refreshes the player once. Import `Mihosoft.Vmf.Runtime` for `Edit`.

```csharp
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

After [C# setup](README.md#run-the-player), run [the example](../lessons/Edit.cs) from `start`.

```sh
dotnet run --project lessons -- edit
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. Nested `Edit` calls on the same root share one batch. An empty edit sends none. If the action throws after a write, that write stays applied and `batch.Failure` signals the failure.

For one undo command, [record a transaction](../lessons/History.md) around `player.Edit`. To update another player, [flush a Sync session](sync.md).
