# Observe a title

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Properties.md) · [Next](Scope.md)

**Preview** · The title display should redraw only when the title changes. Subscribe through the generated descriptor `Track.Properties.Title`.

```csharp
var dusk = new Track { Title = "Dusk" };
var title = Track.Properties.Title;
using (title.Observe(dusk, change =>
    Console.WriteLine($"{change.OldValue} -> {change.NewValue}")))
{
    dusk.Title = "Afterglow";
}
dusk.Title = "Night";
```

After [C# setup](../csharp/README.md#run-the-player), run [Observe.cs](Observe.cs) from `start`.

```sh
dotnet run --project lessons -- 02
```

```text
Dusk -> Afterglow
```

The setter notifies the observer immediately. Leaving `using` disconnects it. Move the last rename inside the block to see a second line. To redraw once for a whole command, [batch the edits](../csharp/edit.md).
