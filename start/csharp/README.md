# Your first playlist in C#

[All guides](../README.md) · [Java](../java/README.md) · **C#** · [TypeScript](../typescript/README.md) · [Python](../python/README.md)

Create two tracks, save a selection and check that it still points to the second track after loading. [Shared model](../src/main/vmf/radio/vmfmodel/Playlist.java) · [Full program](Program.cs)

[Build a track](../lessons/Build.md) · [Batch edits](edit.md) · [Sync an outline](sync.md)

## Run the player

[Download the VMF snapshot](../../README.md#vmf-versions) once for this language.

Use **JDK 21** for generation and the **.NET 10 SDK** to build and run the player. The [project](Playlist.csproj) restores `Mihosoft.Vmf.Runtime` 0.7.0-SNAPSHOT from the local package directory.

From the root of [VMF-Tutorials](../../README.md), open `start`.

**macOS or Linux**

```sh
cd start
sh gradlew vmfGenModelSources
dotnet run --project csharp
```

**Windows PowerShell**

```powershell
cd start
.\gradlew.bat vmfGenModelSources
dotnet run --project csharp
```

Look for `Now playing: Dusk` and the new file `build/csharp.json`.

The project compiles `build/generated-src/vmf-main-csharp/Radio/Model.g.cs` alongside [Program.cs](Program.cs). Import the generated namespace with `using Radio;`. Once the model is generated, `dotnet run --project csharp` is enough for edits to the player.

## Build the playlist

Use object initializers for the two tracks. The generated `Tracks` property already holds a managed collection.

```csharp
var daybreak = new Track { Id = "t1", Title = "Daybreak" };
var dusk = new Track { Id = "t2", Title = "Dusk" };
var playlist = new Playlist();
playlist.Tracks.Add(daybreak);
playlist.Tracks.Add(dusk);
playlist.CurrentTrack = dusk;
```

After the second `Add`, `ReferenceEquals(dusk.Playlist, playlist)` is true. Setting `CurrentTrack` selects the existing object.

## Save and reopen

Use the generated `ModelSnapshot` class. Its JSON writer keeps references by default. Supply the root type as the generic argument when reading.

```csharp
const string output = "build/csharp.json";
File.WriteAllText(output, ModelSnapshot.Write(playlist));

var input = args.Length == 0 ? output : args[0];
var restored = ModelSnapshot.Read<Playlist>(File.ReadAllText(input));
```

In the file, `"currentTrack":"t2"` refers to the track with `"id":"t2"`. `ReferenceEquals(restored.CurrentTrack, restored.Tracks[1])` checks object identity. The player also checks that the track's `Playlist` is the restored owner.

## Try an edit

Add these lines at the end of the program, after the identity check. Run it again.

```csharp
current.Title = "Afterglow";
Console.WriteLine(restored.Tracks[1]?.Title);
```

The second line prints `Afterglow`. You edited the selection and read the change through the list. The file still says `Dusk` because the player saved it before the edit.

## Generate with MSBuild

To generate during a .NET build, try this from `start` with the same JDK and SDK.

```sh
dotnet run --project msbuild/Player
```

The [Radio library](../msbuild/Radio/Radio.csproj) sets `VmfModelProject` to `../..` and pins `Mihosoft.Vmf.Generation` 0.7.0-SNAPSHOT with `PrivateAssets="all"`. The generation task runs its own Gradle build. The project points that build at the downloaded Maven repository so it uses the pinned generator on a fresh machine. MSBuild calls the Gradle wrapper and compiles the model into `Radio.dll`. The [player project](../msbuild/Player/Player.csproj) references that library. Its [program](../msbuild/Player/Program.cs) prints `Now playing: Dusk`. The compiled player needs only .NET.

The [lesson project](../lessons/Lessons.csproj) shares the generated model. Pass a number to the [runner](../lessons/Program.cs) with `dotnet run --project lessons -- 01` to [build your first track](../lessons/Build.md).
