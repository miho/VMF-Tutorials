# Sync two playlists in Java

[First project](../README.md) · **Java** · [C#](../csharp/sync.md) · [TypeScript](../typescript/sync.md) · [Python](../python/sync.md)

**Preview** · The left player owns track `a`, the right player owns `b`. Both start with ID `t2` and title **Dusk**. The [mapping](SyncPlaylists.java) matches IDs and shares titles. Selections stay local.

```java
var rules = new SyncMapping<Track, Track>(
    left, left.getTracks(), Track.Properties.id, id -> Track.newBuilder().withId(id).build(),
    right, right.getTracks(), Track.Properties.id, id -> Track.newBuilder().withId(id).build());
rules.field("title", Track.Properties.title, Track.Properties.title);

try (var session = rules.open(Propagation.BOTH, Deletion.REJECT)) {
    a.setTitle("Afterglow");
    var result = session.flush();
    if (!result.ok()) throw new IllegalStateException(result.issues().toString());
}
```

After [Java setup](README.md#run-the-player), run the example from `start`. It uses `vmf-sync` 0.6.0. On Windows use `.\gradlew.bat` in place of `sh gradlew`.

```sh
sh gradlew syncPlaylists
```

```text
Before flush: Dusk
After flush: Afterglow
Conflict: 0 writes
Retry: Night
```

An [edit batch](edit.md) ends locally. `session.flush()` propagates pending changes. When the players choose **Dawn** and **Night**, the flush reports a conflict and writes nothing. Restore the left title to **Afterglow** and flush again. The right edit now wins.

[Map two different models](https://github.com/miho/VMF/tree/v0.6.0/examples/sync)
