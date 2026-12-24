# Tutorial 17 · Record and replay changes

[All topics](../README.md#topics) · [Previous](../start/java/lessons/10c.md) · [Next](../VMF-Tutorial-17b/README.md)

To save and load a model as JSON, see [Tutorial 05b on Jackson](../VMF-Tutorial-05b/README.md). Here we also save the edits made after that snapshot.

[Try the Replay editor](https://miho.github.io/VMF-Tutorials/replay/). Move **Review article** and press **Undo**. The recording gains two frames. Drag the timeline back one frame to see the move, then open **Journal** to inspect both coordinate changes. **Back to live** returns to the original diagram.

To keep a document and its outline in sync, [connect the two models](../VMF-Tutorial-21/README.md). For one redraw after multiple writes, [use an edit scope](../VMF-Tutorial-04b/README.md). Neither operation publishes a journal frame.

[Live undo](../VMF-Tutorial-04/README.md) operates on the working model. A portable journal stores the edits separately and replays them against a freshly loaded checkpoint. This example edits a document's title and tags. [Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial17/vmfmodel/Document.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial17/Main.java)

## Check the model before recording

Mark the root with `@PortableJournal` from `eu.mihosoft.vmf.core`. The generator checks the same declaration for Java, C#, TypeScript and Python. Remove `@Id` from `Document` and generation tells you which type needs a string ID. You can record ordered tags, a set of unique tags or a managed map with string keys.

Only opt in for roots you plan to exchange with the default binding. VMF still checks actual ID values, references and replay when you record. The annotation does not publish frames.

## Record transitions from a checkpoint

In the model, mark `String getId()` with `@Id` and the `Document` interface with `@WireName("document")`. VMF can now identify `"doc-1"` after a reload and build the binding from the generated model.

```java
private static final JournalBinding BINDING =
        JournalBinding.forModel("tutorial17.document", 1, Document.class);
```

Here `1` is the version of the application's model. It is independent of the VMF release and the frame number.

Save the starting document as `checkpoint.json` and open one recorder while the working model is still at that checkpoint. `JournalRecorder.open()` collects changes privately. It leaves the manual log and any open undo history under their owners’ control. VMF applies each model edit immediately, and the recorder captures the native changes as they happen, including changes made by ordinary transition methods called while it is open. Call `publishFrame()` after each transition to group its pending edits into one verified frame.

```java
mapper.writeValue(checkpointFile.toFile(), working);
ChangeJournal journal;
try (JournalRecorder recorder = JournalRecorder.open(working, BINDING, CHECKPOINT_ID)) {
    working.setTitle("Ready to publish");
    working.getTags().add("reviewed");
    recorder.publishFrame();

    working.setTitle("Published");
    recorder.publishFrame();

    journal = recorder.finish();
}
```

The first frame contains the rename and the tag insertion. The second contains the next rename. `finish()` publishes any pending group and returns the verified journal. For a single transition, `JournalRecorder.recordFrame()` opens the recorder, runs the callback and returns the journal in one call.

Keep the frame boundary on the recorder. Calls to `Changes.startTransaction()` and `Changes.publishTransaction()` are rejected while it owns the recording. A [saved transaction](../start/java/lessons/03c.md) can undo changes to the working model. The journal can replay them on a fresh copy.

If a transition throws, closing the recorder stops recording. It leaves any partial edits on the working model and returns no finished journal. Reload the checkpoint before retrying the whole sequence. [VMF journal guide](https://github.com/miho/VMF/blob/main/docs/change-journal.md)

## Replay the files

Use `VMFDocumentFormat` with `VMFJournalCodec` to choose JSON, YAML or XML. Each file describes the same recorded changes. Load a fresh checkpoint for each replay.

**This tutorial uses the journal preview in VMF 0.7.0-SNAPSHOT.** The portable profile supports JSON and typed Protobuf on all four targets. YAML and XML belong to the extended Java and C# profile. The [cross-language journal example](https://github.com/miho/VMF/tree/main/examples/journal-interop) covers the portable profile.

```java
Files.writeString(journalFile, VMFJournalCodec.write(journal, format));
Document checkpoint = mapper.readValue(checkpointFile.toFile(), Document.class);
ChangeJournal decoded = VMFJournalCodec.read(Files.readString(journalFile), format);
Document result = JournalReplayer.replay(checkpoint, BINDING, CHECKPOINT_ID, decoded);
```

The returned model contains the new title and tag. The loaded checkpoint keeps its starting title and empty tag list. Store the original checkpoint alongside whichever journal format you use.

## Run the lesson

[Prepare the Java snapshot](../README.md#vmf-versions) once. With JDK 21, run `./gradlew run` from `VMF-Tutorial-17`. On Windows, use `.\gradlew.bat run`. Look in `build/tutorial-output` for the JSON checkpoint and the three journal files. Each journal contains the same two frames.

```text
Frame 1: 2 operations
Frame 2: 1 operation
JSON replay: Published [reviewed]
YAML replay: Published [reviewed]
XML replay: Published [reviewed]
```

> **Try it**
>
> Remove just the first `publishFrame()` call. Look for one frame with three operations and the same final title after replay.

## Record the same live actions as the editor

**Preview in 0.7.0-SNAPSHOT** · Rename a track, undo the rename, then redo it. The editor has one undo step. The journal keeps three frames because all three actions changed the model.

Run [Journal.java](../start/java/lessons/Journal.java) with `sh gradlew lesson11` from [start](../start/java/README.md#run-the-player).

```java
var original = Track.newBuilder().withId("t2").withTitle("Dusk").build();
Track working = original.vmf().content().deepCopy();
var binding = JournalBinding.forModel("radio", 1, Track.class);
try (var history = UndoHistory.open(working);
     var recorder = JournalRecorder.open(working, binding, "start")) {
    working.setTitle("Afterglow");
    recorder.publishFrame();
    history.undo();
    var first = recorder.publishSegment().orElseThrow();
    history.redo();
    var last = recorder.finish();
    var restored = JournalReplayer.replay(original, binding, "start", 0, first);
    var replay = JournalReplayer.replay(restored, binding, "start", 2, last);
    System.out.println(original.getTitle() + " -> " + replay.getTitle()
            + " at " + last.transactions().get(0).sequence());
}
```

```text
Dusk -> Afterglow at 3
```

A **frame** groups writes. A **segment** is a journal you can send to another reader while the recorder stays open. `publishFrame()` marks the rename as frame 1. `publishSegment()` includes that frame and publishes the undo as frame 2. `finish()` returns just the redo at sequence 3 and closes the recorder.

The first replay starts at sequence 0. The second needs the resulting model **at sequence 2**, even though the title says **Dusk** again. The checkpoint ID stays the same. Publishing with no new frames returns an empty result and leaves the position alone.

Keep one recorder open across the three actions. VMF checks each frame on the same private copy. In Replay, the diagram, steps and connections each declare an `@Id`. When you move a step, VMF reuses the verified IDs and relationships. Adding or removing a step triggers full verification.

**Try a structural edit in Replay.** Delete **Review article**, press **Undo**, save the recording and reopen it. Step back once. The deletion and the restoration each occupy one slider position. The restoration segment carries the step and its connections, so a reader can start from the diagram just after deletion.

All four targets can exchange maps, unordered sets and two-way references through JSON and Protobuf. Use non-floating keys and unordered set members for portable membership. [See the portable journal rules](https://github.com/miho/VMF/blob/main/docs/change-journal.md#portable-journal-formats).

## Continue a browser recording

[Download the Replay project](https://miho.github.io/VMF-Tutorials/replay/VMF-Replay.zip) · [Browse its source](https://github.com/miho/VMF-Tutorials/tree/master/replay)

In Replay choose **Journal → Save recording**. Run the example in your language and open its output in Replay. Step back once to compare the original diagram with the move and rename made outside the browser.
