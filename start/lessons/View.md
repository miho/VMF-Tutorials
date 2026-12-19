# Read-only views

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Traverse.md) · [Next](Copy.md)

A label needs the latest title but should have no way to edit it. Give the label a read-only view.

```csharp
var dusk = new Track { Title = "Dusk" };
var view = dusk.AsReadOnly();
Console.WriteLine(view.Title);
dusk.Title = "Afterglow";
Console.WriteLine(view.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run [View.cs](View.cs) from `start`.

```sh
dotnet run --project lessons -- 07
```

```text
Dusk
Afterglow
```

The same view follows the rename. Try changing the title through `view` instead. The read-only API prevents the write. For a draft that keeps its old title, [make a deep copy](Copy.md).
