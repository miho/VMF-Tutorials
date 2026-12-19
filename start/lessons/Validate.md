# Validate a title

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Reflect.md) · [Next](Journal.md)

The [model](../src/main/vmf/radio/vmfmodel/Playlist.java) declares `@Length(min = 1)` on `getTitle()`. Let the editor hold an empty string and check it before saving.

```csharp
var track = new Track { Title = "" };
var issue = track.Validate().Single();
Console.WriteLine($"{issue.ModelPath} {issue.ModelCode}");
track.Title = "Dusk";
Console.WriteLine($"Issues: {track.Validate().Count}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Validate.cs](Validate.cs) from `start`.

```sh
dotnet run --project lessons -- 10
```

```text
/title vmf.length
Issues: 0
```

`Validate()` reports the model path and rule. `@Length` checks a present value. Try `Title = null`. To require a title too, add [`@Multiplicity(lower = 1)`](../../VMF-Tutorial-18/README.md) to the getter.
