# Sync two playlists in C#

[First project](../README.md) · [Java](../java/sync.md) · **C#** · [TypeScript](../typescript/sync.md) · [Python](../python/sync.md)

**Preview** · The left player owns track `a`, the right player owns `b`. Both start with ID `t2` and title **Dusk**. The [mapping](../lessons/Sync.cs) matches IDs and shares titles. Selections stay local.

```csharp
var rules = new SyncMapping<Track, Track>(
    left, left.Tracks, Track.Properties.Id, id => new Track { Id = id },
    right, right.Tracks, Track.Properties.Id, id => new Track { Id = id });
rules.Field("title", Track.Properties.Title, Track.Properties.Title);

using var session = rules.Open(Propagation.Both, Deletion.Reject);
a.Title = "Afterglow";
var result = session.Flush();
if (!result.Ok) throw new InvalidOperationException(result.Issues[0].Code);
```

After [C# setup](README.md#run-the-player), run the example from `start`. It uses `Mihosoft.Vmf.Sync` 0.6.0.

```sh
dotnet run --project lessons -- sync
```

```text
Before flush: Dusk
After flush: Afterglow
Conflict: 0 writes
Retry: Night
```

An [edit batch](edit.md) ends locally. `session.Flush()` propagates pending changes. When the players choose **Dawn** and **Night**, the flush reports a conflict and writes nothing. Restore the left title to **Afterglow** and flush again. The right edit now wins.

[Map two different models](https://github.com/miho/VMF/tree/v0.6.0/examples/sync)
