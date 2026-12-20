# Your first playlist in Java

[All guides](../README.md) · **Java** · [C#](../csharp/README.md) · [TypeScript](../typescript/README.md) · [Python](../python/README.md)

Create two tracks, save a selection and check that it still points to the second track after loading. [Shared model](../src/main/vmf/radio/vmfmodel/Playlist.java) · [Full program](Main.java)

[Your first model](../../VMF-Tutorial-01/README.md) · [Batch edits](../../VMF-Tutorial-04b/README.md) · [Sync an outline](../../VMF-Tutorial-21/README.md)

## Run the player

[Download the VMF snapshot](../../README.md#vmf-versions) once for this language.

Use **JDK 21**. The wrapper downloads Gradle and the [build](../build.gradle) resolves the VMF plugin, runtime and Jackson 2 module from the downloaded Maven repository.

From the root of [VMF-Tutorials](../../README.md), open `start`.

**macOS or Linux**

```sh
cd start
sh gradlew run
```

**Windows PowerShell**

```powershell
cd start
.\gradlew.bat run
```

Look for `Now playing: Dusk` and the new file `build/java.json`.

The `run` task generates the model before compiling [Main.java](Main.java). Import `radio.Track` and `radio.Playlist`. The generated Java API is under `build/generated-src/vmf-main/radio`.

## Build the playlist

Use the generated builders to set each track's ID and title. The `Track[]` declaration becomes a managed list, so you can call `add` directly.

```java
var daybreak = Track.newBuilder().withId("t1").withTitle("Daybreak").build();
var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
var playlist = Playlist.newInstance();
playlist.getTracks().add(daybreak);
playlist.getTracks().add(dusk);
playlist.setCurrentTrack(dusk);
```

After the second `add`, `dusk.getPlaylist() == playlist`. The final setter makes `dusk` the selection.

## Save and reopen

Configure Jackson once for reference-aware snapshots. `withReferences(true)` lets the writer use the track's `@Id` and the reader reconnect the link.

```java
var mapper = new ObjectMapper().registerModule(
        VMFJacksonModule.newInstance().withReferences(true));
var output = Path.of("build/java.json");
mapper.writeValue(output.toFile(), playlist);

var input = args.length == 0 ? output : Path.of(args[0]);
var restored = mapper.readValue(input.toFile(), Playlist.class);
```

In the file, `"currentTrack":"t2"` refers to the track with `"id":"t2"`. `restored.getCurrentTrack() == restored.getTracks().get(1)` checks that both paths reach the same object. The loaded track also points back to `restored`.

## Try an edit

Add these lines at the end of `main`, after the identity check. Run it again.

```java
current.setTitle("Afterglow");
System.out.println(restored.getTracks().get(1).getTitle());
```

The second line prints `Afterglow`. You edited the selection and read the change through the list. The file still says `Dusk` because the player saved it before the edit.

[Your first model](../../VMF-Tutorial-01/README.md) · [Exchange a playlist](../README.md#exchange-a-playlist) · [Save a single object with Jackson](../../VMF-Tutorial-05b/README.md)
