# Select by reference

[All topics](../../README.md#topics) · [Previous](Move.md) · [Next](Opposites.md)

Does clearing a selection remove the track? Select the track, rename it through the list, then clear the selection.

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk } };
player.CurrentTrack = dusk;
player.Tracks[0]!.Title = "Afterglow";
Console.WriteLine(player.CurrentTrack.Title);
player.CurrentTrack = null;
Console.WriteLine($"Tracks: {player.Tracks.Count}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Select.cs](Select.cs) from `start`.

```sh
dotnet run --project lessons -- 03b
```

```text
Afterglow
Tracks: 1
```

The selection points to the same track. Clearing it leaves the track in its owning list. The track knows its owner, but it has no list of players that selected it. For a link you can follow both ways, see [opposite references](Opposites.md).
