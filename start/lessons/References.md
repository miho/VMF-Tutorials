# Find references

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Copy.md) · [Next](Reflect.md)

**Preview** · Before deleting a track, find out who still points to it. Keep an index open while clearing the selection.

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
using var index = ModelSnapshot.Reflection.IndexReferences(player);
var use = index.FindUsages(dusk).Single();
Console.WriteLine(use.Property.Name);
player.CurrentTrack = null;
Console.WriteLine($"Uses: {index.FindUsages(dusk).Count}");
```

After [C# setup](../csharp/README.md#run-the-player), run [References.cs](References.cs) from `start`.

```sh
dotnet run --project lessons -- 08
```

```text
currentTrack
Uses: 0
```

The index reports non-owning references. The track still belongs to the playlist. For one lookup use `ModelSnapshot.Reflection.FindUsages(player, dusk)`.
