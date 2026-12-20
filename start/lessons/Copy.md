# What does a deep copy share?

[All topics](../../README.md#topics) · [Previous](View.md) · [Next](Equality.md)

Save a draft with **Dusk** selected. Rename the original track. Does the draft’s selection lead back to the original or to its own copy?

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
var draft = ModelSnapshot.Reflection.DeepCopy(player);
dusk.Title = "Afterglow";
Console.WriteLine($"Original: {dusk.Title}");
Console.WriteLine($"Draft: {draft.Tracks[0]!.Title}");
Console.WriteLine($"Draft selects its own track: {draft.CurrentTrack == draft.Tracks[0]}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Copy.cs](Copy.cs) from `start`.

```sh
dotnet run --project lessons -- 07b
```

```text
Original: Afterglow
Draft: Dusk
Draft selects its own track: True
```

The draft has a separate track. Both paths inside the draft still lead to that one object.

> **Try it**
>
> Rename the draft’s selection. Check both lists again.
