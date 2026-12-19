# Find references

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Equality.md) · [Next](Index.md)

**Preview** · Before deleting **Dusk**, find the property that points to it. The player both owns the track and selects it.

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
foreach (var use in ModelSnapshot.Reflection.FindUsages(player, dusk))
    Console.WriteLine(use.Property.Name);
```

After [C# setup](../csharp/README.md#run-the-player), run [References.cs](References.cs) from `start`.

```sh
dotnet run --project lessons -- 08
```

```text
currentTrack
```

A scan reports incoming references and skips ownership links. Clear the selection before the scan. The result is empty even though the track remains in the list.
