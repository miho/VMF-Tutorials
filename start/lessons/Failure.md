# Failed edits

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Nested.md) · [Next](Binding.md)

**Preview** · A rename succeeds, then the action throws. Inspect the failed batch and read the track again after catching the error.

```csharp
var dusk = new Track { Title = "Dusk" };
using var sub = dusk.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"Failed: {batch.Failure != null}"));
try
{
    dusk.Edit(() =>
    {
        dusk.Title = "Night";
        throw new InvalidOperationException("Import interrupted");
    });
}
catch (InvalidOperationException)
{
    Console.WriteLine($"Title: {dusk.Title}");
}
```

After [C# setup](../csharp/README.md#run-the-player), run [Failure.cs](Failure.cs) from `start`.

```sh
dotnet run --project lessons -- 04d
```

```text
Failed: True
Title: Night
```

VMF reports the failure before the error reaches the caller. The write stays applied. Remove the rename. An empty edit sends no batch.
