# Views and copies

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Traverse.md) · [Next](References.md)

A label should follow edits. A saved draft should keep its old title. Which one needs a copy?

```csharp
var dusk = new Track { Id = "t2", Title = "Dusk" };
var view = dusk.AsReadOnly();
var copy = ModelSnapshot.Reflection.DeepCopy(dusk);
Console.WriteLine($"Same content: {dusk.ContentEquals(copy)}");
dusk.Title = "Afterglow";
Console.WriteLine($"View: {view.Title}, copy: {copy.Title}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Copy.cs](Copy.cs) from `start`.

```sh
dotnet run --project lessons -- 07
```

```text
Same content: True
View: Afterglow, copy: Dusk
```

The read-only view follows the original. The deep copy starts with equal content and has its own identity. Try `ReferenceEquals(dusk, copy)`.
