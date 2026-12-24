# One playlist in four languages

[Tutorial index](../README.md) · [Java](java/README.md) · [C#](csharp/README.md) · [TypeScript](typescript/README.md) · [Python](python/README.md)

![A playlist model branches into Java, C#, TypeScript and Python programs](../resources/img/one-model.svg)

A player needs to remember two tracks and one selection. **Dusk** is both the second track in the list and the track that's playing. Change its title through one path and the other path should show the edit.

## Choose a guide

Each guide starts in the `start` directory of this repository. First [prepare the VMF snapshot](../README.md#vmf-versions) for your language. Then follow one guide.

| Guide | Program | Output |
| :--- | :--- | :--- |
| [Java](java/README.md) | [Main.java](java/Main.java) | `build/java.json` |
| [C#](csharp/README.md) | [Program.cs](csharp/Program.cs) | `build/csharp.json` |
| [TypeScript](typescript/README.md) | [main.ts](typescript/main.ts) | `build/typescript.json` |
| [Python](python/README.md) | [main.py](python/main.py) | `build/python.json` |

## Compare a failed edit

Lesson 04d uses a document whose approval expires when its title changes.
Each program runs the same command twice. A live edit leaves a published document
that you can undo. An atomic edit restores the draft and keeps the redo branch.
Watch when the approval rule runs and when the query reads the new value.

[Java](java/lessons/04d.md) · [C#](lessons/Failure.md) · [TypeScript](typescript/lessons/04d.md) · [Python](python/lessons/04d.md)

## Read the model

![Playlist owns Daybreak and Dusk. The currentTrack reference points to Dusk in that same list.](../resources/img/playlist.svg)

The generator reads [Playlist.java](src/main/vmf/radio/vmfmodel/Playlist.java). The package ends in `.vmfmodel`. That suffix disappears from the generated APIs.

```java
interface Playlist {
    @Contains(opposite = "playlist")
    Track[] getTracks();

    Track getCurrentTrack();
}

interface Track {
    @Id
    String getId();

    @Length(min = 1)
    String getTitle();

    @Container(opposite = "tracks")
    Playlist getPlaylist();
}
```

- **Ownership** comes from `@Contains`. Adding a track to the generated collection also sets the opposite `@Container` property on the track.
- **Selection** is an ordinary reference. Assigning `currentTrack` points at an existing object without moving it or adding another entry.
- **Identity in the file** comes from `@Id`. Give each track a unique ID so a reader can reconnect the selection even when two tracks share a title.
- **Validation** checks a present title against `@Length(min = 1)`. [Try an empty title in C#](lessons/Validate.md).

The [Gradle build](build.gradle) generates Java by default. It also requests the three other languages and a Protobuf schema.

```groovy
vmf {
    targets = ['csharp', 'typescript', 'python', 'protobuf']
}
```

After editing the declarations, rerun `sh gradlew vmfGenModelSources` or `.\gradlew.bat vmfGenModelSources`. For a wire format change, run `sh gradlew vmfUpdateWireLock` first and review the [wire lock](src/main/vmf/radio/vmfmodel/vmf-wire.lock) before committing it. The generated files under `build` are disposable.

[Choose a topic](../README.md#topics). The same build also reads the standalone Java lessons’ [books and reviews](../VMF-Tutorial-03d/src/main/vmf/eu/mihosoft/vmf/tutorial03d/vmfmodel/Book.java), [document tree](../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) and [outline](../VMF-Tutorial-21/src/main/vmf/eu/mihosoft/vmf/tutorial21/vmfmodel/Document.java). Each model has its own package and wire lock. Each lesson creates its own objects.

## Exchange a playlist

Every program writes its own file before reading it back. Open any of the four files and look for the matching `t2` values.

```json
{
  "currentTrack": "t2",
  "tracks": [
    { "id": "t1", "title": "Daybreak" },
    { "id": "t2", "title": "Dusk" }
  ]
}
```

Complete any two guides. In the first program's JSON file, change the title `Dusk` to `Afterglow`. Leave the ID and list order alone. From `start`, give the second program that file as its input. These examples show one pairing per reader.

| Reader | Example command on macOS or Linux |
| :--- | :--- |
| Java | `sh gradlew run --args=build/python.json` |
| C# | `dotnet run --project csharp -- build/java.json` |
| TypeScript | `npm start -- build/csharp.json` |
| Python | `.venv/bin/python python/main.py build/typescript.json` |

Use `.\gradlew.bat` and `.\.venv\Scripts\python.exe` on Windows. The second program should print `Now playing: Afterglow`. Rerunning the writer replaces its own file. Use a copy if you want to keep edits.

## Exchange a Protobuf snapshot

Run the playlist writer in two languages. In Java, run `sh gradlew lesson12` from `start`. Each writer saves a different track. Append the other writer’s path to the read command to check that the title and selection travel together.

| Writer | File | Selected track |
| :--- | :--- | :--- |
| [Java](java/Protobuf.java) | `build/java.pb` | Dusk |
| [C#](lessons/Protobuf.md) | `build/csharp.pb` | Daybreak |
| [TypeScript](typescript/lessons/12.md) | `build/typescript.pb` | Midnight |
| [Python](python/lessons/12.md) | `build/python.pb` | Noon |

For example, after running the Python writer, use `node build/js/typescript/lessons/12.js build/python.pb` to see `Protobuf: Noon`. For Gradle, pass the path with `--args=build/python.pb`.

## Check all four programs

With all four toolchains installed, run the following in `start` on macOS or Linux.

```sh
sh gradlew clean installDist run
dotnet run --project csharp
dotnet build lessons
dotnet build msbuild/Player
npm ci
npm start
python3 -m venv .venv
.venv/bin/python -m pip install -r python/requirements.txt
.venv/bin/python python/main.py
.venv/bin/python check.py
```

On Windows use `.\gradlew.bat`, `python` and `.\.venv\Scripts\python.exe` in place of `sh gradlew`, `python3` and `.venv/bin/python`. [The check](check.py) verifies package versions, all four courses, edit batches, Sync conflicts and all 16 writer/reader pairs for both JSON and Protobuf.

For a larger model with polymorphic instruments, see the [Workshop example](https://github.com/miho/VMF/tree/0bffe7c4/examples/csharp-workshop).
