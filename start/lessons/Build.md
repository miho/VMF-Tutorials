# Build a track

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](../csharp/README.md) · [Next](Properties.md)

Give a new track a stable ID and a title. The generated builder collects both values before `Build()` creates the object.

```csharp
var dusk = Track.NewBuilder().WithId("t2").WithTitle("Dusk").Build();
Console.WriteLine($"{dusk.Id} plays {dusk.Title}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Build.cs](Build.cs) from `start`.

```sh
dotnet run --project lessons -- 01
```

```text
t2 plays Dusk
```

Replace the first line with `var dusk = new Track { Id = "t2", Title = "Dusk" };`. Both forms create the same content.
