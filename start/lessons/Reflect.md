# Build by name

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](References.md) · [Next](Validate.md)

A form supplies the field name `title` at runtime. Ask the generated catalog for a builder.

```csharp
var type = ModelSnapshot.TypeCatalog.Find(typeof(Track))!;
var builder = type.NewBuilder();
var track = (Track)builder.With("title", "Dusk").Build();
Console.WriteLine(track.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run [Reflect.cs](Reflect.cs) from `start`.

```sh
dotnet run --project lessons -- 09
```

```text
Dusk
```

VMF uses the model's logical name `title`. Change the name to `missing` and inspect the error. For a known field use [the typed builder](Build.md).
