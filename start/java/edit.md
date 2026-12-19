# Batch edits

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Rename **Dusk** and select it. Subscribe on the playlist to refresh once with the final title.

```java
var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
var player = Playlist.newBuilder().withTracks(dusk).build();

var sub = player.vmf().changes().afterEdit(batch -> {
    if (batch.failure().isPresent()) return;
    System.out.println(batch.changes().size() + " changes -> " + player.getCurrentTrack().getTitle());
});
try {
    player.vmf().edit(() -> {
        dusk.setTitle("Afterglow");
        player.setCurrentTrack(dusk);
    });
} finally {
    sub.unsubscribe();
}
```

After [Java setup](README.md#run-the-player), run [Edit.java](Edit.java) from `start`. On Windows use `.\gradlew.bat` in place of `sh gradlew`.

```sh
sh gradlew lesson04b
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. The completion listener runs once for both. Move the rename just above the edit and run again. The batch now contains only the selection.

Use a [transaction](lessons/04.md) for one undo step. [See both listeners side by side](../../VMF-Tutorial-04b/README.md)
