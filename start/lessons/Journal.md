# Replay a journal

[All topics](../../README.md#topics) · [Previous](Identity.md) · [Next](Protobuf.md)

**Preview in 0.7.0-SNAPSHOT** · Rename a track, undo the rename, then redo it. The editor has one undo step. The journal keeps three frames because all three actions changed the model.

[Try the Replay editor](https://miho.github.io/VMF-Tutorials/replay/). Move **Review article** and press **Undo**. The recording gains two frames. Drag the timeline back one frame to see the move, then open **Journal** to inspect both coordinate changes. **Back to live** returns to the original diagram.

The shared [model declaration](../src/main/vmf/radio/vmfmodel/Playlist.java) marks `Track` with `@PortableJournal`. VMF checks the shape of the recording root during generation on all four targets. Try moving the annotation to `Playlist`. Its tracks have string IDs, but the playlist itself needs one too. Restore the annotation on `Track` before running the example. The recorder still checks the actual ID values and references at runtime.

```csharp
var original = new Track { Id = "t2", Title = "Dusk" };
var working = ModelSnapshot.Reflection.DeepCopy(original);
var binding = ModelSnapshot.CreateJournalBinding("radio");
using var history = UndoHistory.Open(working);
using var recorder = JournalRecorder<Track>.Open(
    working, ModelSnapshot.Registry, binding, "start");
working.Title = "Afterglow";
recorder.PublishFrame();
history.Undo();
recorder.PublishFrame();
history.Redo();
var journal = recorder.Finish();
var replay = JournalReplayer.Replay(original, binding, "start", 0,
    journal, ModelSnapshot.Registry);
Console.WriteLine($"{original.Title} -> {replay.Title} at {journal.Transactions.Count}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Journal.cs](Journal.cs) from `start`.

```sh
dotnet run --project lessons -- 11
```

```text
Dusk -> Afterglow at 3
```

The first frame changes **Dusk** to **Afterglow**. The second restores **Dusk**. Finishing the recorder publishes the pending redo as frame 3. Replay reads the original checkpoint at sequence 0 and returns a fresh track. The original still says **Dusk**.

Keep one recorder open across the three actions. VMF checks each frame on the same private copy. In Replay, the diagram, steps and connections each declare an `@Id`. When you move a step, VMF reuses the verified IDs and relationships. Adding or removing a step triggers full verification.

After a deletion, Replay starts a fresh recorder. If you press **Undo**, the new frame includes the deleted step and its connections. A reader can restore them without looking up earlier frames.

Try removing the two explicit publication calls. The three writes now share one frame. The live undo steps stay the same.

## Continue a browser recording

[Download the Replay project](https://miho.github.io/VMF-Tutorials/replay/VMF-Replay.zip) · [Browse its source](https://github.com/miho/VMF-Tutorials/tree/master/replay)

In Replay choose **Journal → Save recording**. Run the example in your language and open its output in Replay. Step back once to compare the original diagram with the move and rename made outside the browser.
