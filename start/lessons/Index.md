# Index references

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](References.md) · [Next](Reflect.md)

**Preview** · The player has **Dusk** selected. Keep an index open while clearing the selection. What happens to the usage count?

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
using var index = ModelSnapshot.Reflection.IndexReferences(player);
var use = index.FindUsages(dusk).Single();
Console.WriteLine(use.Property.Name);
player.CurrentTrack = null;
Console.WriteLine($"Uses: {index.FindUsages(dusk).Count}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Index.cs](Index.cs) from `start`.

```sh
dotnet run --project lessons -- 08b
```

```text
currentTrack
Uses: 0
```

The index follows changes until you close it. The list still owns the track when the count reaches zero. For a single check, [scan once](References.md).
