# Move a track

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Scope.md) · [Next](Select.md)

Move **Dusk** from one playlist to another. What happens to the original list and to the track’s owner?

```csharp
var dusk = new Track { Title = "Dusk" };
var first = new Playlist { Tracks = { dusk } };
var second = new Playlist();
second.Tracks.Add(dusk);
Console.WriteLine($"First list: {first.Tracks.Count}");
Console.WriteLine($"New owner: {dusk.Playlist == second}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Move.cs](Move.cs) from `start`.

```sh
dotnet run --project lessons -- 03
```

```text
First list: 0
New owner: True
```

A track can belong to at most one `@Contains` list at a time. Adding it to the second list removes it from the first and updates the opposite `@Container` property.
