# Preserve a selection with a stable ID

[All topics](../../README.md#topics) · [Previous](Json.md) · [Next](Journal.md)

The player stores the selection by ID. Where does `t2` appear in the JSON, and what does the reader do with it?

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
var json = ModelSnapshot.Write(player);
Console.WriteLine(json);
var restored = ModelSnapshot.Read<Playlist>(json);
var same = ReferenceEquals(restored.CurrentTrack, restored.Tracks[0]);
Console.WriteLine($"Same track: {same}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Identity.cs](Identity.cs) from `start`.

```sh
dotnet run --project lessons -- 10c
```

```text
{"currentTrack":"t2","tracks":[{"id":"t2","title":"Dusk"}]}
Same track: True
```

The `@Id` declaration makes `t2` the link between `currentTrack` and the track in the list. Both paths lead to one restored object. Change the title and save again. Which values stay the same?
