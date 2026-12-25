# VMF Tutorials

[![VMF tutorial builds](https://github.com/miho/VMF-Tutorials/actions/workflows/gradle.yml/badge.svg?branch=master)](https://github.com/miho/VMF-Tutorials/actions/workflows/gradle.yml)
[**Open the interactive reader**](https://miho.github.io/VMF-Tutorials/) · [First project](start/README.md) · [Topics](#topics) · [More in Java](#more-in-java) · [VMF versions](#vmf-versions)

VMF turns annotated Java interfaces into native model APIs for Java, C#, TypeScript and Python.

[**Try the diagram editor**](https://miho.github.io/VMF-Tutorials/editor/) in your browser. Move a step, edit its properties or delete it and undo. The canvas and outline share one generated model. [See how it works](https://github.com/miho/VMF-Tutorials/tree/master/editor).

[**See VMF Sync in action**](https://miho.github.io/VMF-Tutorials/sync/). Drag **Review article** to **Writer** on the task board. Watch the diagram change, then undo. Open **Transformation** to see how VMF connects the two models.

[**Record and replay a diagram**](https://miho.github.io/VMF-Tutorials/replay/). Move **Review article** and undo. Press **Play** to watch the diagram take shape, including your move and its undo. **Journal** shows the sequence and operations behind each action.

[**Download the Replay project**](https://miho.github.io/VMF-Tutorials/replay/VMF-Replay.zip) · [Source and instructions](https://github.com/miho/VMF-Tutorials/tree/master/replay). Continue a browser recording in Java, C#, TypeScript or Python, then open the result in the editor. The Python example runs offline from the ZIP.

- [**Run your first project**](#choose-a-language)
  Save a [two-track playlist](start/README.md), reopen it and check that the player still selects the same track.
- [**Explore by topic**](#topics)
  [Correct a quote](VMF-Tutorial-03d/README.md), [publish a document](VMF-Tutorial-04b/README.md) or [sync its outline](VMF-Tutorial-21/README.md). Switch languages on the lesson page.

## Choose a language

Clone [this repository](https://github.com/miho/VMF-Tutorials) and install **JDK 21** for the generator. [Prepare the VMF snapshot](#vmf-versions) once, then follow a setup guide to save and reopen a playlist.

| Start here | Also install | What you will use |
| :--- | :--- | :--- |
| [**Java**](start/java/README.md) | Nothing else | Generated builders and Jackson 2 |
| [**C#**](start/csharp/README.md) | .NET 10 SDK | Native properties and `ModelSnapshot.Read<Playlist>` |
| [**TypeScript**](start/typescript/README.md) | Node.js 22+ with npm | ES modules, managed lists and `===` |
| [**Python**](start/python/README.md) | Python 3.10+ with pip and venv | Keyword arguments, `snake_case` and `is` |

Want to compare languages? [Open a playlist written by another program](start/README.md#exchange-a-playlist). All four read the same JSON. After generation, the C#, TypeScript and Python programs run without a JVM.

<a id="c-lessons"></a>
<a id="playlist-lessons"></a>
<a id="java-lessons"></a>

## Topics

Each lesson runs independently. Choose a language beside the topic. The Java column includes the original [standalone projects](#run-a-java-tutorial). The other examples run from `start` after [setup](#choose-a-language).

### Create and observe

| Topic | Languages |
| :--- | :--- |
| Your first object | [Java](VMF-Tutorial-01/README.md) · [C#](start/lessons/Build.md) · [TypeScript](start/typescript/lessons/01.md) · [Python](start/python/lessons/01.md) |
| Observe a property | [Java](VMF-Tutorial-02/README.md) · [C#](start/lessons/Observe.md) · [TypeScript](start/typescript/lessons/02.md) · [Python](start/python/lessons/02.md) |
| Typed properties | [Java](VMF-Tutorial-02b/README.md) · [C#](start/lessons/Properties.md) · [TypeScript](start/typescript/lessons/01b.md) · [Python](start/python/lessons/01b.md) |
| Listener scope | [Java](start/java/lessons/02b.md) · [C#](start/lessons/Scope.md) · [TypeScript](start/typescript/lessons/02b.md) · [Python](start/python/lessons/02b.md) |
| Watch a list | [Java](start/java/lessons/05.md) · [C#](start/lessons/Binding.md) · [TypeScript](start/typescript/lessons/05.md) · [Python](start/python/lessons/05.md) |

### Ownership and references

A book lists its authors. A review quotes one of them. Can you find both links when only one has an opposite?

| Topic | Languages |
| :--- | :--- |
| Move a child | [Java](VMF-Tutorial-03/README.md) · [C#](start/lessons/Move.md) · [TypeScript](start/typescript/lessons/03.md) · [Python](start/python/lessons/03.md) |
| Select by reference | [Java](start/java/lessons/03b.md) · [C#](start/lessons/Select.md) · [TypeScript](start/typescript/lessons/03b.md) · [Python](start/python/lessons/03b.md) |
| Opposite references | [Java](VMF-Tutorial-03b/README.md) · [C#](start/lessons/Opposites.md) · [TypeScript](start/typescript/lessons/03r.md) · [Python](start/python/lessons/03r.md) |
| Find usages once | [Java](VMF-Tutorial-03c/README.md) · [C#](start/lessons/References.md) · [TypeScript](start/typescript/lessons/08.md) · [Python](start/python/lessons/08.md) |
| Live reference index | [Java](VMF-Tutorial-03d/README.md) · [C#](start/lessons/Index.md) · [TypeScript](start/typescript/lessons/08b.md) · [Python](start/python/lessons/08b.md) |

<a id="edit-and-sync"></a>

### Record and edit

**Publish** renames a draft and adds an appendix. Open an undo history and group both writes in one edit. The same edit lets a view refresh once. Use a recorder only when a tool needs the individual changes. If you undo Publish, the editor offers Redo. A recorder running alongside it logs the changes that restored the draft.

| Topic | Languages |
| :--- | :--- |
| Record changes | [Java](start/java/lessons/03c.md) · [C#](start/lessons/Record.md) · [TypeScript](start/typescript/lessons/03c.md) · [Python](start/python/lessons/03c.md) |
| Undo and redo | [Java](VMF-Tutorial-04/README.md) · [C#](start/lessons/History.md) · [TypeScript](start/typescript/lessons/04.md) · [Python](start/python/lessons/04.md) |
| Batch edits | [Java](VMF-Tutorial-04b/README.md) · [C#](start/csharp/edit.md) · [TypeScript](start/typescript/edit.md) · [Python](start/python/edit.md) |
| Nested edits | [Java](start/java/lessons/04c.md) · [C#](start/lessons/Nested.md) · [TypeScript](start/typescript/lessons/04c.md) · [Python](start/python/lessons/04c.md) |
| Failed edits | [Java](start/java/lessons/04d.md) · [C#](start/lessons/Failure.md) · [TypeScript](start/typescript/lessons/04d.md) · [Python](start/python/lessons/04d.md) |

### Explore the model

| Topic | Languages |
| :--- | :--- |
| Traversal strategies | [Java](VMF-Tutorial-06/README.md) · [C#](start/lessons/Traverse.md) · [TypeScript](start/typescript/lessons/06.md) · [Python](start/python/lessons/06.md) |
| Read-only views | [Java](VMF-Tutorial-07/README.md) · [C#](start/lessons/View.md) · [TypeScript](start/typescript/lessons/07.md) · [Python](start/python/lessons/07.md) |
| Deep copies | [Java](VMF-Tutorial-12/README.md) · [C#](start/lessons/Copy.md) · [TypeScript](start/typescript/lessons/07b.md) · [Python](start/python/lessons/07b.md) |
| Content equality | [Java](VMF-Tutorial-10/README.md) · [C#](start/lessons/Equality.md) · [TypeScript](start/typescript/lessons/07c.md) · [Python](start/python/lessons/07c.md) |
| Inspect a type | [Java](start/java/lessons/09b.md) · [C#](start/lessons/Inspect.md) · [TypeScript](start/typescript/lessons/09b.md) · [Python](start/python/lessons/09b.md) |
| Build by name | [Java](VMF-Tutorial-13/README.md) · [C#](start/lessons/Reflect.md) · [TypeScript](start/typescript/lessons/09.md) · [Python](start/python/lessons/09.md) |

### Validate and save

| Topic | Languages |
| :--- | :--- |
| Validate a title | [Java](start/java/lessons/10.md) · [C#](start/lessons/Validate.md) · [TypeScript](start/typescript/lessons/10.md) · [Python](start/python/lessons/10.md) |
| Plain JSON | [Java](VMF-Tutorial-05b/README.md) · [C#](start/lessons/Json.md) · [TypeScript](start/typescript/lessons/10b.md) · [Python](start/python/lessons/10b.md) |
| Stable IDs in JSON | [Java](start/java/lessons/10c.md) · [C#](start/lessons/Identity.md) · [TypeScript](start/typescript/lessons/10c.md) · [Python](start/python/lessons/10c.md) |
| Replay a journal | [Java](VMF-Tutorial-17/README.md) · [C#](start/lessons/Journal.md) · [TypeScript](start/typescript/lessons/11.md) · [Python](start/python/lessons/11.md) |
| Protobuf snapshots | [Java](VMF-Tutorial-17b/README.md) · [C#](start/lessons/Protobuf.md) · [TypeScript](start/typescript/lessons/12.md) · [Python](start/python/lessons/12.md) |

### Sync

A heading and its outline entry have different types. Match them by ID and edit either side.

| Topic | Languages |
| :--- | :--- |
| Sync an outline | [Java](VMF-Tutorial-21/README.md) · [C#](start/csharp/sync.md) · [TypeScript](start/typescript/sync.md) · [Python](start/python/sync.md) |
| Resolve a conflict | [Java](start/java/lessons/13b.md) · [C#](start/lessons/Conflict.md) · [TypeScript](start/typescript/lessons/13b.md) · [Python](start/python/lessons/13b.md) |

## More in Java

These standalone projects explore additional features of the Java API and its build tools.

| Lesson | What you will do |
| :--- | :--- |
| [05 · Copy with builders](VMF-Tutorial-05/README.md) | Copy selected properties to another object. |
| [08 · Delegation](VMF-Tutorial-08/README.md) | Implement a method and invoke it by name. |
| [09 · Defaults](VMF-Tutorial-09/README.md) | Inspect and restore an initial value. |
| [11 · Annotations](VMF-Tutorial-11/README.md) | Find input and output ports by metadata. |
| [14 · Javadoc](VMF-Tutorial-14/README.md) | Carry model documentation into the generated API. |
| [15 · External types](VMF-Tutorial-15/README.md) | Use a vector from a Java library. |
| [16 · Maven](VMF-Tutorial-16/README.md) | Generate and run a model from a POM. |
| [18 · Collection constraints](VMF-Tutorial-18/README.md) | Check lists, sets, multiplicity and a custom rule on import. |
| [18b · Managed maps](VMF-Tutorial-18b/README.md) | Count spare parts by name and follow changes on a read-only display. |
| [19 · Lookup by key](VMF-Tutorial-19/README.md) | Find a product by SKU and see what happens when it changes. |
| [20 · Generic relationships](VMF-Tutorial-20/README.md) | Read a supplier's JSON into a typed catalog. |
| [20b · Generic bounds](VMF-Tutorial-20/Tutorial-20b.md) | Choose a bound and recognize rejected declarations. Optional reading. |

## Run a Java tutorial

Install JDK 21 and [prepare the VMF bundle](#vmf-versions) once. Run these commands from the repository root.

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

All 29 numbered projects, the playlist course and the Flow, Sync and Replay editors use **VMF 0.7.0-SNAPSHOT**. The project versions are in [common.properties](config/common.properties). The stabilization archive contains the matching generator, Gradle and Maven plugins, Java libraries, VCollections 0.3.8, NuGet packages, npm tarballs and Python wheels.

This checkout uses an unpublished candidate. With the archive supplied for this build, run the following command at the root of VMF-Tutorials.

```sh
python config/prepare-vmf.py --bundle /path/to/vmf-0.7.0-SNAPSHOT-ed221faf.zip
```

CI builds [the pinned VMF commit](https://github.com/miho/VMF/commit/ed221faf90e51290616d2e221ee73ea316807c30) once and passes its archive and digest to clean tutorial jobs. The jobs check the same source revision and npm locks as this checkout. Build timestamps can change the archive digest, so use the matching `config/vmf.sha256` for each build.

The [setup script](config/prepare-vmf.py) verifies the archive's SHA-256 digest and unpacks it into `.vmf/`. If you have the prepared checkout, run `python config/prepare-vmf.py` to check its cache. It repairs missing or modified files and leaves matching files in place, so Replay can start while a lesson builds. Regenerate your models when the candidate changes. Run `npm ci` in each Node project and reinstall the pinned wheels using `python -m pip install --force-reinstall -r python/requirements.txt` from `start`.

- Jackson 2 snapshots and [Draft-07 schemas](VMF-Tutorial-18/README.md#validate-a-json-import-and-generate-a-schema) are stable in Java. [Protobuf v1 snapshots](start/lessons/Protobuf.md) work across all four targets.
- [Maintain dependent properties, read delegated queries and validate before commit](start/java/lessons/04d.md) and [publish verified segments](VMF-Tutorial-17/README.md) with the pinned snapshot.
- [Typed properties](start/lessons/Properties.md), [reference lookup](start/lessons/References.md), [journals](VMF-Tutorial-17/README.md), [edit completion](VMF-Tutorial-04b/README.md) and [Sync](#sync) are previews.

Try [MSBuild generation](start/csharp/README.md#generate-with-msbuild), [reflective method calls](VMF-Tutorial-08/README.md#call-the-method-by-name) and VMF's [workflow-to-diagram Sync example](https://github.com/miho/VMF/tree/0bffe7c4/examples/sync). The exercises use the core runtime and optional Sync packages.

For local development, all Gradle projects accept `-PvmfLocal` to check Maven Local first for VMF and VCollections.

## Upgrading from VMF 0.6

Start with the matching generator and runtime from the [same bundle](#vmf-versions).
Regenerate the models in every language you use. Keep the build plugin and any
Sync packages on that version too.

Ada approved the original title. In lesson 04d a local `maintain` rule clears
that approval when Publish renames the draft. A delegated query reads the
updated approval. A second rule gives the new cover its title as soon as
the command attaches it. The command adds an appendix before validation fails.
Pick the outcome your application needs.

| Run the example | Keep the appendix for the user to undo | Roll back before listeners see the change |
|---|---|---|
| [Java](start/java/lessons/04d.md) | `root.vmf().edit(publish)` | `root.vmf().atomicEdit(publish)` |
| [C#](start/lessons/Failure.md) | `root.Edit(Publish)` | `root.AtomicEdit(Publish)` |
| [TypeScript](start/typescript/lessons/04d.md) | `root.vmfChanges.edit(publish)` | `root.vmfChanges.atomicEdit(publish)` |
| [Python](start/python/lessons/04d.md) | `root.vmf_changes.edit(publish)` | `root.vmf_changes.atomic_edit(publish)` |

The Python and TypeScript helper `edit(root, publish)` in 0.6 rolled back on failure.
Remove its import and use the last column to retain rollback on supported trees.
Java and C# keep their existing grouping behavior. Open [one history](VMF-Tutorial-04/README.md)
per document. Both calls group a successful publish into one undo step.

## Run every tutorial

After [preparing the snapshot](#vmf-versions), run `./build-and-run-all.sh` on macOS or Linux, or `.\build-and-run-all.bat` on Windows, from the repository root. These scripts clean, build and run the 29 numbered Java projects with JDK 21 and Maven 3.9. The [cross-language check](start/README.md#check-all-four-programs) runs separately so the Java course needs no other SDKs.
