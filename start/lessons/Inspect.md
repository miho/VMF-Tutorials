# Inspect a type

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Reflect.md) · [Next](Validate.md)

Which fields could a form editor offer for a track? Ask VMF for the logical property names and print them in alphabetical order.

```csharp
var type = ModelSnapshot.TypeCatalog.Find(typeof(Track))!;
foreach (var name in type.Properties.Select(p => p.Name).Order())
    Console.WriteLine(name);
```

After [C# setup](../csharp/README.md#run-the-player), run [Inspect.cs](Inspect.cs) from `start`.

```sh
dotnet run --project lessons -- 09b
```

```text
id
playlist
title
```

The list includes the link back to the playlist. The metadata describes the declaration even when the track has no owner.
