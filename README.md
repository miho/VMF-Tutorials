# VMF Tutorials

[![VMF tutorial builds](https://github.com/miho/VMF-Tutorials/actions/workflows/gradle.yml/badge.svg?branch=master)](https://github.com/miho/VMF-Tutorials/actions/workflows/gradle.yml)
[**Open the interactive reader**](https://miho.github.io/VMF-Tutorials/) · [First project](start/README.md) · [Playlist lessons](#playlist-lessons) · [Java in depth](#java-lessons) · [VMF 0.6.0](https://github.com/miho/VMF/releases/tag/v0.6.0)

VMF turns annotated Java interfaces into native model APIs for Java, C#, TypeScript and Python.

- [**Java in depth**](#java-lessons)
  Start with [one property](VMF-Tutorial-01/README.md). Then [locate an author](VMF-Tutorial-03c/README.md), [publish a document](VMF-Tutorial-04b/README.md) or [update a stock count](VMF-Tutorial-18b/README.md). Each project stands on its own.
- [**Compare four languages**](#playlist-lessons)
  Choose a [language](#choose-a-language) and try one operation at a time. The same [two-track playlist](start/README.md) makes it easy to compare the four APIs.

## Choose a language

Clone [this repository](https://github.com/miho/VMF-Tutorials) and install **JDK 21** for the generator. The Gradle wrapper is included. Each setup guide saves and reopens a playlist.

| Start here | Also install | What you will use |
| :--- | :--- | :--- |
| [**Java**](start/java/README.md) | Nothing else | Generated builders and Jackson 2 |
| [**C#**](start/csharp/README.md) | .NET 10 SDK | Native properties and `ModelSnapshot.Read<Playlist>` |
| [**TypeScript**](start/typescript/README.md) | Node.js 22+ with npm | ES modules, managed lists and `===` |
| [**Python**](start/python/README.md) | Python 3.10+ with pip and venv | Keyword arguments, `snake_case` and `is` |

Want to compare languages? [Open a playlist written by another program](start/README.md#exchange-a-playlist). All four read the same JSON. After generation, the C#, TypeScript and Python programs run without a JVM.

## Edit and Sync

Clicking **Publish** renames a document and adds an appendix. A player can rename and select a track in one click, too. Which part of the operation do you want to control?

| Goal | Document editor in Java | Playlist |
| :--- | :--- | :--- |
| Undo both changes in one step | [04 · Undo and redo](VMF-Tutorial-04/README.md) | [Java](start/java/lessons/04.md) · [C#](start/lessons/History.md) · [TypeScript](start/typescript/lessons/04.md) · [Python](start/python/lessons/04.md) |
| Refresh once after both changes | [04b · Batch edits](VMF-Tutorial-04b/README.md) | [Java](start/java/edit.md) · [C#](start/csharp/edit.md) · [TypeScript](start/typescript/edit.md) · [Python](start/python/edit.md) |
| Send a rename to another model | [21 · Sync the outline](VMF-Tutorial-21/README.md) | [Java](start/java/sync.md) · [C#](start/csharp/sync.md) · [TypeScript](start/typescript/sync.md) · [Python](start/python/sync.md) |

<a id="c-lessons"></a>

## Playlist lessons

Pick a topic, then switch languages to compare the same task. Every lesson runs independently from `start` after [setup](start/README.md#choose-a-guide). Each uses the same [playlist model](start/src/main/vmf/radio/vmfmodel/Playlist.java).

### Create and observe

| Lesson | Examples |
| :--- | :--- |
| 01 · Build a track | [Java](start/java/lessons/01.md) · [C#](start/lessons/Build.md) · [TypeScript](start/typescript/lessons/01.md) · [Python](start/python/lessons/01.md) |
| 01b · Typed properties | [Java](start/java/lessons/01b.md) · [C#](start/lessons/Properties.md) · [TypeScript](start/typescript/lessons/01b.md) · [Python](start/python/lessons/01b.md) |
| 02 · Observe a title | [Java](start/java/lessons/02.md) · [C#](start/lessons/Observe.md) · [TypeScript](start/typescript/lessons/02.md) · [Python](start/python/lessons/02.md) |
| 02b · Listener scope | [Java](start/java/lessons/02b.md) · [C#](start/lessons/Scope.md) · [TypeScript](start/typescript/lessons/02b.md) · [Python](start/python/lessons/02b.md) |
| 03 · Move a track | [Java](start/java/lessons/03.md) · [C#](start/lessons/Move.md) · [TypeScript](start/typescript/lessons/03.md) · [Python](start/python/lessons/03.md) |
| 03b · Select by reference | [Java](start/java/lessons/03b.md) · [C#](start/lessons/Select.md) · [TypeScript](start/typescript/lessons/03b.md) · [Python](start/python/lessons/03b.md) |

### Record and edit

| Lesson | Examples |
| :--- | :--- |
| 03c · Record changes | [Java](start/java/lessons/03c.md) · [C#](start/lessons/Record.md) · [TypeScript](start/typescript/lessons/03c.md) · [Python](start/python/lessons/03c.md) |
| 04 · Undo and redo | [Java](start/java/lessons/04.md) · [C#](start/lessons/History.md) · [TypeScript](start/typescript/lessons/04.md) · [Python](start/python/lessons/04.md) |
| 04b · Batch edits | [Java](start/java/edit.md) · [C#](start/csharp/edit.md) · [TypeScript](start/typescript/edit.md) · [Python](start/python/edit.md) |
| 04c · Nested edits | [Java](start/java/lessons/04c.md) · [C#](start/lessons/Nested.md) · [TypeScript](start/typescript/lessons/04c.md) · [Python](start/python/lessons/04c.md) |
| 04d · Failed edits | [Java](start/java/lessons/04d.md) · [C#](start/lessons/Failure.md) · [TypeScript](start/typescript/lessons/04d.md) · [Python](start/python/lessons/04d.md) |

### Explore the model

| Lesson | Examples |
| :--- | :--- |
| 05 · Watch a list | [Java](start/java/lessons/05.md) · [C#](start/lessons/Binding.md) · [TypeScript](start/typescript/lessons/05.md) · [Python](start/python/lessons/05.md) |
| 06 · Traverse a playlist | [Java](start/java/lessons/06.md) · [C#](start/lessons/Traverse.md) · [TypeScript](start/typescript/lessons/06.md) · [Python](start/python/lessons/06.md) |
| 07 · Read-only views | [Java](start/java/lessons/07.md) · [C#](start/lessons/View.md) · [TypeScript](start/typescript/lessons/07.md) · [Python](start/python/lessons/07.md) |
| 07b · Deep copies | [Java](start/java/lessons/07b.md) · [C#](start/lessons/Copy.md) · [TypeScript](start/typescript/lessons/07b.md) · [Python](start/python/lessons/07b.md) |
| 07c · Content equality | [Java](start/java/lessons/07c.md) · [C#](start/lessons/Equality.md) · [TypeScript](start/typescript/lessons/07c.md) · [Python](start/python/lessons/07c.md) |
| 08 · Find references | [Java](start/java/lessons/08.md) · [C#](start/lessons/References.md) · [TypeScript](start/typescript/lessons/08.md) · [Python](start/python/lessons/08.md) |
| 08b · Index references | [Java](start/java/lessons/08b.md) · [C#](start/lessons/Index.md) · [TypeScript](start/typescript/lessons/08b.md) · [Python](start/python/lessons/08b.md) |
| 09 · Build by name | [Java](start/java/lessons/09.md) · [C#](start/lessons/Reflect.md) · [TypeScript](start/typescript/lessons/09.md) · [Python](start/python/lessons/09.md) |
| 09b · Inspect a type | [Java](start/java/lessons/09b.md) · [C#](start/lessons/Inspect.md) · [TypeScript](start/typescript/lessons/09b.md) · [Python](start/python/lessons/09b.md) |

### Validate, save and sync

| Lesson | Examples |
| :--- | :--- |
| 10 · Validate a title | [Java](start/java/lessons/10.md) · [C#](start/lessons/Validate.md) · [TypeScript](start/typescript/lessons/10.md) · [Python](start/python/lessons/10.md) |
| 10b · Plain JSON | [Java](start/java/lessons/10b.md) · [C#](start/lessons/Json.md) · [TypeScript](start/typescript/lessons/10b.md) · [Python](start/python/lessons/10b.md) |
| 10c · JSON references | [Java](start/java/lessons/10c.md) · [C#](start/lessons/Identity.md) · [TypeScript](start/typescript/lessons/10c.md) · [Python](start/python/lessons/10c.md) |
| 11 · Replay a journal | [Java](start/java/lessons/11.md) · [C#](start/lessons/Journal.md) · [TypeScript](start/typescript/lessons/11.md) · [Python](start/python/lessons/11.md) |
| 12 · Protobuf snapshots | [Java](start/java/lessons/12.md) · [C#](start/lessons/Protobuf.md) · [TypeScript](start/typescript/lessons/12.md) · [Python](start/python/lessons/12.md) |
| 13 · Sync two playlists | [Java](start/java/sync.md) · [C#](start/csharp/sync.md) · [TypeScript](start/typescript/sync.md) · [Python](start/python/sync.md) |
| 13b · Resolve a conflict | [Java](start/java/lessons/13b.md) · [C#](start/lessons/Conflict.md) · [TypeScript](start/typescript/lessons/13b.md) · [Python](start/python/lessons/13b.md) |

## Java lessons

For a first encounter with VMF, [01](VMF-Tutorial-01/README.md) starts with one property. If you already have a model and want to save it, go straight to [05b](VMF-Tutorial-05b/README.md).

### Build a model

| Lesson | What you will do |
| :--- | :--- |
| [01 · First model](VMF-Tutorial-01/README.md) | Turn a getter into a usable Java API. |
| [02 · Changes](VMF-Tutorial-02/README.md) | Listen for a rename and end the subscription. |
| [02b · Typed properties](VMF-Tutorial-02b/README.md) | Trim a name through a generated property descriptor. |
| [03 · Containment](VMF-Tutorial-03/README.md) | Move a child and inspect both parents. |
| [03b · Cross-references](VMF-Tutorial-03b/README.md) | Keep a book and its authors in sync. |
| [03c · Find references](VMF-Tutorial-03c/README.md) | Find Ada in a book’s author list and in a review that quotes her. |
| [03d · Index references](VMF-Tutorial-03d/README.md) | Correct a quote credit and see which references change. |
| [04 · Undo and redo](VMF-Tutorial-04/README.md) | Reverse two changes in one undo step. |
| [04b · Batch edits](VMF-Tutorial-04b/README.md) | Watch a document change twice and refresh the tree once. |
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
| [17b · Protobuf snapshots](VMF-Tutorial-17b/README.md) | Save a draft as bytes and reopen it after the document changes. |
| [18 · Validation](VMF-Tutorial-18/README.md) | Check lists, sets, multiplicity and a custom rule on import. |
| [18b · Managed maps](VMF-Tutorial-18b/README.md) | Count spare parts by name and follow changes on a read-only display. |
| [19 · Lookup by key](VMF-Tutorial-19/README.md) | Find a product by SKU and see what happens when it changes. |
| [20 · Generic relationships](VMF-Tutorial-20/README.md) | Read a supplier's JSON into a typed catalog. |
| [20b · Generic bounds](VMF-Tutorial-20/Tutorial-20b.md) | Choose a bound and recognize rejected declarations. Optional reading. |
| [21 · Sync a document and its outline](VMF-Tutorial-21/README.md) | Connect a heading to its outline entry and rename it from either editor. |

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
- [Typed properties](start/lessons/Properties.md), [reference lookup](start/lessons/References.md), [journals](VMF-Tutorial-17/README.md), [edit completion and Sync](#edit-and-sync) are previews.

Try [MSBuild generation](start/csharp/README.md#generate-with-msbuild), [reflective method calls](VMF-Tutorial-08/README.md#call-the-method-by-name) and VMF's [workflow-to-diagram Sync example](https://github.com/miho/VMF/tree/v0.6.0/examples/sync). Query and gRPC packages are outside the [0.6.0 release](https://github.com/miho/VMF/releases/tag/v0.6.0).

For local development, the playlist and lessons 02b, 03c, 03d, 04b, 05b and 17–21 accept `-PvmfLocal` to check Maven Local first for VMF and VCollections.

## Run every tutorial

Run `./build-and-run-all.sh` on macOS or Linux, or `.\build-and-run-all.bat` on Windows, from the repository root. These scripts clean, build and run the 29 numbered Java projects with JDK 21 and Maven 3.9. The [playlist check](start/README.md#check-all-four-programs) runs separately so the Java course needs no other SDKs.
