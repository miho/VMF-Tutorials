# Which tracks does a traversal visit?

[All topics](../../README.md#topics) · [Previous](Failure.md) · [Next](View.md)

The playlist owns **Daybreak**. The player is previewing **Dusk** from outside that list. Which tracks belong in an export of just this playlist?

```csharp
var day = new Track { Title = "Daybreak" };
var dusk = new Track { Title = "Dusk" };
var player = new Playlist { Tracks = { day }, CurrentTrack = dusk };

var modes = new[] {
    ModelTraversalStrategy.ContainmentTree, ModelTraversalStrategy.UniqueNode
};
foreach (var mode in modes)
{
    var nodes = ModelSnapshot.Reflection.Traverse(player, mode);
    var titles = nodes.OfType<Track>().Select(t => t.Title).Order();
    Console.WriteLine($"{mode}: {string.Join(", ", titles)}");
}
```

After [C# setup](../csharp/README.md#run-the-player), run [Traverse.cs](Traverse.cs) from `start`.

```sh
dotnet run --project lessons -- 06
```

```text
ContainmentTree: Daybreak
UniqueNode: Daybreak, Dusk
```

Containment follows the owned list. Visiting each reachable object once also follows the selection. The example sorts the titles so you can compare membership.

> **Try it**
>
> Select **Daybreak** instead. It has two paths from the playlist. How many times does each walk visit it?
