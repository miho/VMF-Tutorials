# Take a recording from the browser to your own code

[Open Replay](https://miho.github.io/VMF-Tutorials/replay/) · [Download the project](https://miho.github.io/VMF-Tutorials/replay/VMF-Replay.zip) · [Browse the source](https://github.com/miho/VMF-Tutorials/tree/master/replay)

One article review diagram travels between four programs. Each program replays the original edits on a generated VMF model, renames the first step and moves it 80 units right and 40 down. Those three writes make **one new frame**. Open the result in Replay and step back once to see the difference.

## Try it in a minute

Extract the ZIP and open a terminal in the folder containing `Replay.html`. Use Python 3.10 or newer. The included sample and Python runtime work offline.

```sh
python replay/run.py python
```

Open `Replay.html`, click **Open** and choose `from-python.json`. Frame 6 shows **Edited in Python**. Step back to frame 5 to see **Draft ready**. **Back to live** lets you continue editing. Undo starts empty when you open a recording.

On macOS or Linux use `python3` if needed. From a repository checkout run these commands from the VMF-Tutorials root with JDK 21 available. Prepare the VMF bundle as described in the repository README. The first run generates the models.

## Use your own diagram

1. In Replay, move or delete a step, then undo. Keep at least one step in the final diagram.
2. Choose **Journal → Save recording**. The file includes the initial diagram and every recorded action, including deleted content. **Save diagram** exports the current state alone.
3. Put the recording in the project folder. Choose any one language below. Each command reads the same input and writes a separate file.

```sh
python replay/run.py java "Flow recording.json" from-java.json
python replay/run.py csharp "Flow recording.json" from-csharp.json
python replay/run.py typescript "Flow recording.json" from-typescript.json
python replay/run.py python "Flow recording.json" from-python.json --name "Ready for review"
```

Open the returned file in Replay or pass it to another language. For example, run `python replay/run.py csharp from-java.json continued.json` after the Java command. The first build may download development dependencies. The recording stays on your computer.

| Choose a language | Tools for the ZIP besides Python | Edit this file |
|---|---|---|
| Java | JDK 21 | [Replay.java](https://github.com/miho/VMF-Tutorials/blob/master/replay/java/Replay.java) |
| C# | .NET 10 SDK | [Program.cs](https://github.com/miho/VMF-Tutorials/blob/master/replay/csharp/Program.cs) |
| TypeScript | Node.js 22+ with npm | [replay.ts](https://github.com/miho/VMF-Tutorials/blob/master/replay/typescript/replay.ts) |
| Python | Python 3.10+ | [replay.py](https://github.com/miho/VMF-Tutorials/blob/master/replay/python/replay.py) |

## Follow the edit

The editor and the project share [Diagram.java](https://github.com/miho/VMF-Tutorials/blob/master/editor/src/main/vmf/flow/vmfmodel/Diagram.java). The ZIP includes the model, generated C#, TypeScript and Python sources, the pinned VMF 0.7.0-SNAPSHOT bundle and the Gradle wrapper. Java generates its classes at build time. To regenerate all four targets, run `sh ../start/gradlew vmfGenModelSources` from `replay` after running the example. On Windows use `..\start\gradlew.bat vmfGenModelSources`.

The diagram, steps and connections each declare an `@Id`. All four languages use those IDs directly. Move a step in the editor and open **Journal**. Both coordinate writes target the same step ID.

Each example checks the checkpoint ID and sequence during replay. It opens a `JournalRecorder` on the resulting live model at the last sequence. The move and rename run in one `atomicEdit`. The example calls `requireValid` on the edited step before commit. It then calls `publishSegment` to get a verified journal starting at that sequence. The browser keeps the recorder open across edits so it can reuse the verified IDs and relationships for moves and renames.

Use a version 2 `vmf-flow-recording` file from the current editor. Earlier recordings are unsupported. The example uses version 2 of the Flow model and the same VMF V1 JSON journal format. The file wraps a snapshot and a list of labeled journals. Each journal starts from the previous result. A frame that undoes a deletion includes the restored objects' definitions.

For the API details see [recording a live model](https://github.com/miho/VMF/blob/main/docs/change-journal.md#record-a-live-model).
