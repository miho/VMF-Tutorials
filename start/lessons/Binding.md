# Bind a .NET list

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Failure.md) · [Next](Traverse.md)

A .NET view can follow a read-only list as the player adds a track. Listen through `INotifyCollectionChanged` from `System.Collections.Specialized`.

```csharp
var player = new Playlist();
var view = (INotifyCollectionChanged)player.AsReadOnly().Tracks;
NotifyCollectionChangedEventHandler log = (_, e) =>
    Console.WriteLine($"{e.Action} at {e.NewStartingIndex}");
view.CollectionChanged += log;
player.Tracks.Add(new Track { Title = "Dusk" });
view.CollectionChanged -= log;
```

After [C# setup](../csharp/README.md#run-the-player), run [Binding.cs](Binding.cs) from `start`.

```sh
dotnet run --project lessons -- 05
```

```text
Add at 0
```

The event reports the new index. The view stays live after you detach the handler. For a window using the same API, see the [WPF example](https://github.com/miho/VMF/tree/v0.6.0/examples/csharp-binding).
