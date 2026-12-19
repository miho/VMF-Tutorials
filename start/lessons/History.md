# Undo and redo

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](Move.md) · [Next](Binding.md)

Treat a rename and a selection as one undoable command. Start recording on the playlist so it also sees the track.

```csharp
var changes = player.VmfChanges;
changes.Start();
changes.StartTransaction();
player.Edit(() =>
{
    dusk.Title = "Afterglow";
    player.CurrentTrack = dusk;
});
var command = changes.PublishTransaction() ?? throw new InvalidOperationException("Empty command");
changes.Stop();

if (!command.Undo()) throw new InvalidOperationException("Cannot undo");
Console.WriteLine($"Undo: {dusk.Title}, selected: {player.CurrentTrack != null}");
if (!command.Redo()) throw new InvalidOperationException("Cannot redo");
Console.WriteLine($"Redo: {dusk.Title}, selected: {player.CurrentTrack == dusk}");
```

After [C# setup](../csharp/README.md#run-the-player), run [History.cs](History.cs) from `start`.

```sh
dotnet run --project lessons -- 04
```

```text
Undo: Dusk, selected: False
Redo: Afterglow, selected: True
```

The transaction groups undo history. [`Edit` (preview)](../csharp/edit.md) lets a view refresh once after the writes. Stop recording before undoing. A later write can invalidate the command, so check the return value.
