# Listener scope

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Observe.md) · [Next](Move.md)

Subscribe once on the playlist. Which events reach you when you rename a track and then select it?

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk } };
using var sub = player.VmfChanges.AddListener(
    change => Console.WriteLine(change.PropertyName), ModelChangeScope.Recursive);
dusk.Title = "Afterglow";
player.CurrentTrack = dusk;
```

After [C# setup](../csharp/README.md#run-the-player), run [Scope.cs](Scope.cs) from `start`.

```sh
dotnet run --project lessons -- 02b
```

```text
title
currentTrack
```

Replace `ModelChangeScope.Recursive` with `ModelChangeScope.Local`. Only the selection is local. The rename happened on a contained track.
