# Sync two playlists

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](lessons/12.md) · [Next](lessons/13b.md)

**Preview** · The left player owns track `a` and the right owns `b`. Both start as **Dusk** with ID `t2`. Map the titles and rename the left track.

```java
var rules = new SyncMapping<Track, Track>(
        left, left.getTracks(), Track.Properties.id, id -> Track.newBuilder().withId(id).build(),
        right, right.getTracks(), Track.Properties.id, id -> Track.newBuilder().withId(id).build());
rules.field("title", Track.Properties.title, Track.Properties.title);

try (var session = rules.open(Propagation.BOTH, Deletion.REJECT)) {
    a.setTitle("Afterglow");
    System.out.println("Before flush: " + b.getTitle());
    var result = session.flush();
    if (!result.ok()) throw new IllegalStateException(result.issues().toString());
    System.out.println("After flush: " + b.getTitle());
    if (left.getCurrentTrack() != a || right.getCurrentTrack() != null) {
        throw new AssertionError("Selections must stay local");
    }
}
```

After [Java setup](README.md#run-the-player), run [SyncPlaylists.java](SyncPlaylists.java) from `start`. On Windows use `.\gradlew.bat` in place of `sh gradlew`.

```sh
sh gradlew lesson13
```

```text
Before flush: Dusk
After flush: Afterglow
```

The first flush copies the title to the track with the same ID. Selections stay local. Try editing `b` and printing the title of `a`.

[Resolve a conflict](lessons/13b.md) · [Sync two different models](../../VMF-Tutorial-21/README.md)
