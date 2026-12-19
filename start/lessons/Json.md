# Plain JSON

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Validate.md) · [Next](Identity.md)

Save just one track in memory. Load it and print its title. No file or playlist is needed.

```csharp
var dusk = new Track { Title = "Dusk" };
var json = ModelSnapshot.WritePlain(dusk);
Console.WriteLine(json);
var restored = ModelSnapshot.ReadPlain<Track>(json);
Console.WriteLine(restored.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run [Json.cs](Json.cs) from `start`.

```sh
dotnet run --project lessons -- 10b
```

```text
{"title":"Dusk"}
Dusk
```

Rename the original track after writing the JSON. The restored track still says **Dusk**.
