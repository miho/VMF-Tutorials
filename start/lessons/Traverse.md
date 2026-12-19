# Traverse a playlist

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Binding.md) · [Next](View.md)

Print the owned tracks in order. **Dusk** is also selected, so it has two paths from the player.

```csharp
var day = new Track { Title = "Daybreak" };
var dusk = new Track { Title = "Dusk" };
var player = new Playlist { Tracks = { day, dusk }, CurrentTrack = dusk };
var tree = ModelSnapshot.Reflection.Traverse(player, ModelTraversalStrategy.ContainmentTree);
foreach (var track in tree.OfType<Track>())
    Console.WriteLine(track.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run [Traverse.cs](Traverse.cs) from `start`.

```sh
dotnet run --project lessons -- 06
```

```text
Daybreak
Dusk
```

`ContainmentTree` follows ownership. It skips the selection and the back reference to the player. To follow other references and visit each instance once, try `ModelTraversalStrategy.UniqueNode`.
