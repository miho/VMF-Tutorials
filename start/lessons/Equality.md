# Content equality

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Copy.md) · [Next](References.md)

Two editors created a track with the same title. Are they looking at one object? Do the values agree?

```csharp
var a = new Track { Title = "Dusk" };
var b = new Track { Title = "Dusk" };
Console.WriteLine($"Same object: {ReferenceEquals(a, b)}");
Console.WriteLine($"Same content: {a.ContentEquals(b)}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Equality.cs](Equality.cs) from `start`.

```sh
dotnet run --project lessons -- 07c
```

```text
Same object: False
Same content: True
```

Change just the second title to **Night**. Only the content comparison changes.
