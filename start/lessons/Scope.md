# Which changes reach the listener?

[All topics](../../README.md#topics) · [Previous](Properties.md) · [Next](Binding.md)

A player shows the current selection and all track titles. Attach two listeners to the playlist, then rename a track and select it.

```csharp
var dusk = new Track { Title = "Dusk" };
var player = new Playlist { Tracks = { dusk } };
var changes = player.VmfChanges;
using var local = changes.AddListener(
    c => Console.WriteLine("Local: " + c.PropertyName), ModelChangeScope.Local);
using var tree = changes.AddListener(
    c => Console.WriteLine("Tree: " + c.PropertyName), ModelChangeScope.Recursive);
dusk.Title = "Afterglow";
player.CurrentTrack = dusk;
```

After [C# setup](../csharp/README.md#run-the-player), run [Scope.cs](Scope.cs) from `start`.

```sh
dotnet run --project lessons -- 02b
```

```text
Tree: title
Local: currentTrack
Tree: currentTrack
```

The title belongs to a child, so only the recursive listener sees the rename. The selection belongs to the playlist itself. Both listeners see it.

> **Try it**
>
> Move the track to a different playlist before renaming it. Which listener on the first playlist will still report the title?
