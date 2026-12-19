# Typed properties

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Build.md) · [Next](Observe.md)

**Preview** · Use the generated title descriptor to read a track’s title and add **(live)** to it.

```csharp
var dusk = new Track { Title = "Dusk" };
var title = Track.Properties.Title;
title.Set(dusk, title.Get(dusk) + " (live)");
Console.WriteLine(dusk.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run [Properties.cs](Properties.cs) from `start`.

```sh
dotnet run --project lessons -- 01b
```

```text
Dusk (live)
```

The descriptor and the ordinary getter read the same value. Try passing a playlist to the descriptor. It expects a `Track`.
