# Deep copies

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](View.md) · [Next](Equality.md)

Save a draft of the whole playlist. Rename one of the original tracks and check the title inside the draft.

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk } };
var draft = ModelSnapshot.Reflection.DeepCopy(player);
dusk.Title = "Afterglow";
Console.WriteLine($"Original: {dusk.Title}");
Console.WriteLine($"Draft: {draft.Tracks[0]!.Title}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Copy.cs](Copy.cs) from `start`.

```sh
dotnet run --project lessons -- 07b
```

```text
Original: Afterglow
Draft: Dusk
```

A deep copy includes the contained track. Try editing the draft’s first track and check the original again.
