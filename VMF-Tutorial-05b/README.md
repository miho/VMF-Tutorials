# Tutorial 05b · Save and load VMF models with Jackson

[All topics](../README.md#topics) · [Previous](../start/java/lessons/10.md) · [Next](../start/java/lessons/10c.md)

Register `VMFJacksonModule` once on a Jackson `ObjectMapper`. You can then pass a generated model instance directly to `writeValueAsString` and read it back with `readValue`. [Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial05b/vmfmodel/Playlist.java) · [Runnable example](src/main/java/eu/mihosoft/vmf/tutorial05b/Main.java)

## Add the Jackson module

Use the same version of `vmf-jackson` as your VMF plugin. For VMF 0.6.0, add this dependency to `build.gradle`.

```groovy
dependencies {
    implementation 'eu.mihosoft.vmf:vmf-jackson:0.6.0'
}
```

The tutorial's [Gradle build](build.gradle) reads the shared version from [common.properties](../config/common.properties).

## Serialize one track and read it back

Start with two properties in the model definition.

```java
interface Track {
    String getTitle();
    int getSeconds();
}
```

In your Java application, import Jackson's mapper and the VMF module.

```java
import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;
import java.io.IOException;
```

VMF 0.6.0 provides a stable Jackson 2 snapshot API. Use the no-argument factory. The example runs this code in `main` and declares `throws IOException`.

```java
var mapper = new ObjectMapper().registerModule(VMFJacksonModule.newInstance());

Track track = Track.newBuilder().withTitle("Daybreak").withSeconds(180).build();
String json = mapper.writeValueAsString(track);
System.out.println(json);
Track copy = mapper.readValue(json, Track.class);
```

```json
{"seconds":180,"title":"Daybreak"}
```

Pass the generated `Track.class` to `readValue`. The module uses the track's builder to create a fresh instance with the same title and duration. Changing `copy` leaves `track` untouched.

## Save a playlist to a file

The same mapper can save a whole [containment tree](../VMF-Tutorial-03/README.md). In the model definition, `@Contains` makes the playlist own its tracks. Leave the optional `currentTrack` selection empty for this first save.

```java
import eu.mihosoft.vmf.core.Contains;

interface Playlist {
    @Contains
    Track[] getTracks();

    Track getCurrentTrack();
}
```

Reuse the first track and add a second one. The example uses `Files` and `Path` from `java.nio.file`.

```java
Track second = Track.newBuilder().withTitle("Dusk").withSeconds(210).build();
Playlist playlist = Playlist.newBuilder().withTracks(track, second).build();

Path directory = Files.createDirectories(Path.of("build", "tutorial-output"));
Path file = directory.resolve("playlist.json");
mapper.writeValue(file.toFile(), playlist);
Playlist loaded = mapper.readValue(file.toFile(), Playlist.class);
```

Open `build/tutorial-output/playlist.json`. The generated list becomes a JSON array with one nested object per track.

```json
{"tracks":[{"seconds":180,"title":"Daybreak"},{"seconds":210,"title":"Dusk"}]}
```

Both tracks load in their original order. Since the playlist had no selection, `loaded.getCurrentTrack()` returns `null`.

## Optional · Preserve the current track

Now select the first track. This adds a second path to the same mutable object. The default mapper rejects a populated cross-reference on write. To keep the selection, enable `withReferences(true)` on a second mapper and use it for both writing and reading. The referenced track must belong to the containment tree you save.

```java
playlist.setCurrentTrack(track);
var referenceMapper = new ObjectMapper().registerModule(
        VMFJacksonModule.newInstance().withReferences(true));
String playlistJson = referenceMapper.writeValueAsString(playlist);
Playlist restored = referenceMapper.readValue(playlistJson, Playlist.class);
```

```json
{"currentTrack":"1","tracks":[{"@vmf-id":"1","seconds":180,"title":"Daybreak"},{"seconds":210,"title":"Dusk"}]}
```

The value of `currentTrack` matches the first track's `@vmf-id`. The VMF module resolves that ID to the same object in the loaded list. You can check its identity with `==`.

```java
boolean sameTrack = restored.getCurrentTrack() == restored.getTracks().get(0); // true
```

To deliberately leave selections out of a plain export, configure a fresh module with `.withReferences(VMFJacksonModule.ReferenceMode.OMIT)`. To keep your own track IDs across saves, [declare a stable ID](../start/java/lessons/10c.md).

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-05b`. On Windows, use `.\gradlew.bat run`. The program prints the three JSON documents above and checks the track values, list order and current track after loading.

> **Try it**
>
> Give the second track the same title as the first. Inspect the reference-aware JSON and find the ID that still singles out the first object.

[Round-trip a single title in memory](../start/java/lessons/Json.java) with `sh gradlew lesson10b` from [`start`](../start/java/README.md#run-the-player).
