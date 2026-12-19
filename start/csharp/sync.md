# Sync two playlists

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](../lessons/Protobuf.md) · [Next](../lessons/Conflict.md)

**Preview** · The left player owns track `a` and the right owns `b`. Both start as **Dusk** with ID `t2`. Map the titles and rename the left track.

```csharp
var rules = new SyncMapping<Track, Track>(
    left, left.Tracks, Track.Properties.Id, id => new Track { Id = id },
    right, right.Tracks, Track.Properties.Id, id => new Track { Id = id });
rules.Field("title", Track.Properties.Title, Track.Properties.Title);

using var session = rules.Open(Propagation.Both, Deletion.Reject);
a.Title = "Afterglow";
Console.WriteLine("Before flush: " + b.Title);
var result = session.Flush();
if (!result.Ok) throw new InvalidOperationException(result.Issues[0].Code);
Console.WriteLine("After flush: " + b.Title);
if (left.CurrentTrack != a || right.CurrentTrack != null)
    throw new InvalidOperationException("Selections must stay local");
```

After [C# setup](README.md#run-the-player), run [Sync.cs](../lessons/Sync.cs) from `start`.

```sh
dotnet run --project lessons -- 13
```

```text
Before flush: Dusk
After flush: Afterglow
```

The first flush copies the title to the track with the same ID. Selections stay local. Try editing `b` and printing the title of `a`.

[Resolve a conflict](../lessons/Conflict.md) · [Sync two different models](../../VMF-Tutorial-21/README.md)
