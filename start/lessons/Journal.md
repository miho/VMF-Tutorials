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
var first = recorder.PublishSegment() ?? throw new InvalidOperationException();
history.Redo();
var last = recorder.Finish();
var restored = JournalReplayer.Replay(original, binding, "start", 0, first, ModelSnapshot.Registry);
var replay = JournalReplayer.Replay(restored, binding, "start", 2, last, ModelSnapshot.Registry);
Console.WriteLine($"{original.Title} -> {replay.Title} at {last.Transactions[0].Sequence}");
```

After [C# setup](../csharp/README.md#run-the-player), run [Journal.cs](Journal.cs) from `start`.

```sh
dotnet run --project lessons -- 11
```

```text
Dusk -> Afterglow at 3
```

A **frame** groups writes. A **segment** is a journal you can send to another reader while the recorder stays open. `PublishFrame()` marks the rename as frame 1. `PublishSegment()` includes that frame and publishes the undo as frame 2. `Finish()` returns just the redo at sequence 3 and closes the recorder.

The first replay starts at sequence 0. The second needs the resulting model **at sequence 2**, even though the title says **Dusk** again. The checkpoint ID stays the same. Publishing with no new frames returns an empty result and leaves the position alone.

Keep one recorder open across the three actions. VMF checks each frame on the same private copy. In Replay, the diagram, steps and connections each declare an `@Id`. When you move a step, VMF reuses the verified IDs and relationships. Adding or removing a step triggers full verification.

**Try a structural edit in Replay.** Delete **Review article**, press **Undo**, save the recording and reopen it. Step back once. The deletion and the restoration each occupy one slider position. The restoration segment carries the step and its connections, so a reader can start from the diagram just after deletion.

All four targets can exchange maps, unordered sets and two-way references through JSON and Protobuf. Use non-floating keys and unordered set members for portable membership. [See the portable journal rules](https://github.com/miho/VMF/blob/main/docs/change-journal.md#portable-journal-formats).

## Continue a browser recording

[Download the Replay project](https://miho.github.io/VMF-Tutorials/replay/VMF-Replay.zip) · [Browse its source](https://github.com/miho/VMF-Tutorials/tree/master/replay)

In Replay choose **Journal → Save recording**. Run the example in your language and open its output in Replay. Step back once to compare the original diagram with the move and rename made outside the browser.
