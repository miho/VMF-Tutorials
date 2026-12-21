# Replay a journal

[All topics](../../README.md#topics) · [Previous](Identity.md) · [Next](Protobuf.md)

**Preview** · Save the rename separately from the original track. `Id = "t2"` identifies the same track during replay.

[Try the Replay editor](https://miho.github.io/VMF-Tutorials/replay/). Move **Review article** and press **Undo**. The recording gains two frames. Drag the timeline back one frame to see the move, then open **Journal** to inspect both coordinate changes. **Back to live** returns to the original diagram.

```csharp
var original = new Track { Id = "t2", Title = "Dusk" };
var working = ModelSnapshot.Reflection.DeepCopy(original);
var binding = ModelSnapshot.CreateJournalBinding("radio");
using var recorder = JournalRecorder<Track>.Open(
    working, ModelSnapshot.Registry, binding, "start", 0);
working.Title = "Afterglow";
recorder.PublishFrame();
var journal = recorder.Finish();
var replay = JournalReplayer.Replay(original, binding, "start", 0,
    journal, ModelSnapshot.Registry);
```

After [C# setup](../csharp/README.md#run-the-player), run [Journal.cs](Journal.cs) from `start`.

```sh
dotnet run --project lessons -- 11
```

```text
Dusk -> Afterglow
```

The frame advances sequence 0 to 1. Replay checks the checkpoint name and starting sequence, then returns a new track. Use [undo](History.md) to change a live object.
