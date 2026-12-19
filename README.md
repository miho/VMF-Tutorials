# VMF Tutorials

[![VMF tutorial builds](https://github.com/miho/VMF-Tutorials/actions/workflows/gradle.yml/badge.svg?branch=master)](https://github.com/miho/VMF-Tutorials/actions/workflows/gradle.yml)
[**Open the interactive reader**](https://miho.github.io/VMF-Tutorials/) · [First project](start/README.md) · [C# lessons](#c-lessons) · [Java lessons](#java-lessons) · [VMF 0.6.0](https://github.com/miho/VMF/releases/tag/v0.6.0)

![A playlist model branches into Java, C#, TypeScript and Python programs](resources/img/one-model.svg)

## Choose a language

VMF turns annotated Java interfaces into native model APIs for Java, C#, TypeScript and Python.

Build a two-track playlist, select **Dusk** and save it. When you open the file again, how does the player know which track to play? Each guide answers that question with the same model and a runnable program.

Clone [this repository](https://github.com/miho/VMF-Tutorials) and install **JDK 21** for the generator. The Gradle wrapper is included. Pick one language below.

| Start here | Also install | What you will use |
| :--- | :--- | :--- |
| [**Java**](start/java/README.md) | Nothing else | Generated builders and Jackson 2 |
| [**C#**](start/csharp/README.md) | .NET 10 SDK | Native properties and `ModelSnapshot.Read<Playlist>` |
| [**TypeScript**](start/typescript/README.md) | Node.js 22+ with npm | ES modules, managed lists and `===` |
| [**Python**](start/python/README.md) | Python 3.10+ with pip and venv | Keyword arguments, `snake_case` and `is` |

Want to compare languages? [Open a playlist written by another program](start/README.md#exchange-a-playlist). All four read the same JSON. After generation, the C#, TypeScript and Python programs run without a JVM.

## Edit and Sync

**Batch edits** to refresh the player once after two writes. [Java](start/java/edit.md) · [C#](start/csharp/edit.md) · [TypeScript](start/typescript/edit.md) · [Python](start/python/edit.md)

**Sync two playlists** and resolve a conflicting rename. [Java](start/java/sync.md) · [C#](start/csharp/sync.md) · [TypeScript](start/typescript/sync.md) · [Python](start/python/sync.md)

## C# lessons

Start with [the C# player](start/csharp/README.md) for generation, JSON and object identity. Each lesson uses the same [model](start/src/main/vmf/radio/vmfmodel/Playlist.java), [project](start/lessons/Lessons.csproj) and [runner](start/lessons/Program.cs). From `start`, run `dotnet run --project lessons -- 01` and change the number to follow along.

| Lesson | What you will do |
| :--- | :--- |
| [01 · Build a track](start/lessons/Build.md) | Construct a track with the generated builder. |
| [02 · Observe a title](start/lessons/Observe.md) | Listen to one property and stop listening. |
| [03 · Move a track](start/lessons/Move.md) | Move a track to a new owner and check the old selection. |
| [04 · Undo and redo](start/lessons/History.md) | Undo two writes together, then restore both. |
| [05 · Bind a .NET list](start/lessons/Binding.md) | Observe a live read-only list through a .NET interface. |
| [06 · Traverse a playlist](start/lessons/Traverse.md) | Visit the owned tracks once each. |
| [07 · Views and copies](start/lessons/Copy.md) | Compare a live view with an independent copy. |
| [08 · Find references](start/lessons/References.md) | Find the selection before removing a track. |
| [09 · Build by name](start/lessons/Reflect.md) | Construct a track from a field name supplied at runtime. |
| [10 · Validate a title](start/lessons/Validate.md) | Check an empty title against the model declaration. |
| [11 · Replay a journal](start/lessons/Journal.md) | Apply a recorded rename to a fresh checkpoint. |
| [12 · Protobuf snapshots](start/lessons/Protobuf.md) | Exchange a binary playlist with Java. |

## Java lessons

For a first encounter with VMF, [01](VMF-Tutorial-01/README.md) starts with one property. If you already have a model and want to save it, go straight to [05b](VMF-Tutorial-05b/README.md).

### Build a model

| Lesson | What you will do |
| :--- | :--- |
| [01 · First model](VMF-Tutorial-01/README.md) | Turn a getter into a usable Java API. |
| [02 · Changes](VMF-Tutorial-02/README.md) | Listen for a rename and end the subscription. |
| [03 · Containment](VMF-Tutorial-03/README.md) | Move a child and inspect both parents. |
| [03b · Cross-references](VMF-Tutorial-03b/README.md) | Keep a book and its authors in sync. |
| [04 · Undo and redo](VMF-Tutorial-04/README.md) | Reverse two changes in one edit. |
| [05 · Builders](VMF-Tutorial-05/README.md) | Copy selected properties to another object. |
| [05b · JSON with Jackson](VMF-Tutorial-05b/README.md) | Save one track, load a playlist and preserve a selection. |

### Work with objects

| Lesson | What you will do |
| :--- | :--- |
| [06 · Traversal](VMF-Tutorial-06/README.md) | Walk an object graph in a chosen order. |
| [07 · Immutability](VMF-Tutorial-07/README.md) | Compare a fixed value with a live read-only view. |
| [08 · Delegation](VMF-Tutorial-08/README.md) | Implement a method and invoke it by name. |
| [09 · Defaults](VMF-Tutorial-09/README.md) | Inspect and restore an initial value. |
| [10 · Equality](VMF-Tutorial-10/README.md) | Decide which values affect equality and hashing. |
| [11 · Annotations](VMF-Tutorial-11/README.md) | Find input and output ports by metadata. |
| [12 · Copies](VMF-Tutorial-12/README.md) | Check which items a shallow copy shares. |

### Build tools and exchange data

| Lesson | What you will do |
| :--- | :--- |
| [13 · Reflection](VMF-Tutorial-13/README.md) | Discover a type, build an instance and edit a named property. |
| [14 · Javadoc](VMF-Tutorial-14/README.md) | Carry model documentation into the generated API. |
| [15 · External types](VMF-Tutorial-15/README.md) | Use a vector from a Java library. |
| [16 · Maven](VMF-Tutorial-16/README.md) | Generate and run a model from a POM. |
| [17 · Change journals](VMF-Tutorial-17/README.md) | Replay edits from a checkpoint in JSON, YAML and XML. |
| [18 · Validation](VMF-Tutorial-18/README.md) | Check lists, sets, multiplicity and a custom rule on import. |
| [19 · Lookup by key](VMF-Tutorial-19/README.md) | Find a product by SKU and see what happens when it changes. |
| [20 · Generic relationships](VMF-Tutorial-20/README.md) | Read a supplier's JSON into a typed catalog. |
| [20b · Generic bounds](VMF-Tutorial-20/Tutorial-20b.md) | Choose a bound and recognize rejected declarations. Optional reading. |

## Run a Java tutorial

With JDK 21, run these commands from the repository root.

```sh
cd VMF-Tutorial-01
./gradlew run
```

On Windows use `.\gradlew.bat run`. The wrapper downloads Gradle on first use. Edit the declarations under `src/main/vmf`. The plugin regenerates the Java API under `build/generated-src/vmf-main` before compilation.

[Tutorial 16](VMF-Tutorial-16/README.md) uses Maven 3.9. Run `mvn clean verify` from its directory.

## Read offline

The reader bundles the guides, diagrams and linked source files in `build/VMF-Tutorials.html`. Search by title or section, switch languages and open examples without leaving the page.

To build it, run these commands from the repository root with Python 3.10+ in a virtual environment.

```sh
python -m pip install -r reader/requirements.txt
python reader/build.py
```

Open the HTML file in a browser. Rebuild after editing the lessons. To run the optional browser checks, install Chrome and Node.js, then run `npm --prefix reader ci` and `npm --prefix reader test`.

## VMF versions

All examples use [VMF 0.6.0](https://github.com/miho/VMF/releases/tag/v0.6.0). When upgrading, regenerate the sources and match each runtime to the generator.

- Gradle reads [one version](config/common.properties) for the plugin and Jackson. The Java runtime brings in VCollections 0.3.7. [Tutorial 16](VMF-Tutorial-16/pom.xml) pins the same VMF release in Maven.
- The [NuGet](start/csharp/Playlist.csproj), [npm](start/package.json) and [PyPI](start/python/requirements.txt) projects pin their native runtimes. No snapshot repository or local VMF build is required.
- Jackson 2 snapshots and [Draft-07 schemas](VMF-Tutorial-18/README.md#validate-a-json-import-and-generate-a-schema) are stable in Java. [Protobuf v1 snapshots](start/lessons/Protobuf.md) work across all four targets.
- [Typed properties](start/lessons/Observe.md), [reference lookup](start/lessons/References.md), [journals](VMF-Tutorial-17/README.md), [edit completion and Sync](#edit-and-sync) are previews.

Try [MSBuild generation](start/csharp/README.md#generate-with-msbuild), [reflective method calls](VMF-Tutorial-08/README.md#call-the-method-by-name) and VMF's [workflow-to-diagram Sync example](https://github.com/miho/VMF/tree/v0.6.0/examples/sync). Query and gRPC packages are outside the [0.6.0 release](https://github.com/miho/VMF/releases/tag/v0.6.0).

For local development, the playlist and lessons 05b and 17–20 accept `-PvmfLocal` to check Maven Local first for VMF and VCollections.

## Run every tutorial

Run `./build-and-run-all.sh` on macOS or Linux, or `.\build-and-run-all.bat` on Windows, from the repository root. These scripts clean, build and run the 22 numbered Java projects with JDK 21 and Maven 3.9. The [playlist check](start/README.md#check-all-four-programs) runs separately so the Java course needs no other SDKs.
