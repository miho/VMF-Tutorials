# Trim two titles with one property

[All topics](../../README.md#topics) · [Previous](Observe.md) · [Next](Scope.md)

**Preview** · Two imported titles have extra spaces. Can we trim both with one property descriptor?

```csharp
var title = Track.Properties.Title;
var day = new Track { Title = "  Daybreak" };
var dusk = new Track { Title = "Dusk  " };
foreach (var track in new[] { day, dusk })
{
    title.Set(track, title.Get(track)!.Trim());
    Console.WriteLine($"[{track.Title}]");
}
```

After [C# setup](../csharp/README.md#run-the-player), run [Properties.cs](Properties.cs) from `start`.

```sh
dotnet run --project lessons -- 01b
```

```text
[Daybreak]
[Dusk]
```

The descriptor belongs to the type. Pass it a track to choose which title to read or write. The ordinary getter sees the trimmed value immediately.

> **Try it**
>
> Skip the setter. The brackets make the extra spaces visible.
