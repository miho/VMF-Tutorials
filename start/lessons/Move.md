# Move a track

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Observe.md) · [Next](History.md)

Move the selected track to a second playlist. Which links change automatically?

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var first = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
var second = new Playlist();
second.Tracks.Add(dusk);
```

After [C# setup](../csharp/README.md#run-the-player), run [Move.cs](Move.cs) from `start`.

```sh
dotnet run --project lessons -- 03
```

```text
First list: 0
New owner: True
Still selected: True
```

`Tracks` owns the track. Adding it to `second` removes it from `first` and updates `Playlist`. The selection is an ordinary reference, so the player clears it explicitly.
