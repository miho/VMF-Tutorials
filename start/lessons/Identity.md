# JSON references

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Json.md) · [Next](Journal.md)

Save the playlist with **Dusk** selected. Does the restored selection point to the exact track in the restored list?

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

We gave the track ID `t2`. The `@Id` annotation tells VMF to use that value for `currentTrack`. The reader reconnects both paths to one instance.
