# Batch edits in Java

[First project](../README.md) · **Java** · [C#](../csharp/edit.md) · [TypeScript](../typescript/edit.md) · [Python](../python/edit.md)

**Preview** · Rename a track and select it. The player should refresh once, with the final title. Subscribe on the playlist so `afterEdit` sees changes to its tracks too.

```java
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

After [Java setup](README.md#run-the-player), run [the example](Edit.java) from `start`. On Windows use `.\gradlew.bat` in place of `sh gradlew`.

```sh
sh gradlew edit
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. Nested `vmf().edit` calls on the same root share one batch. An empty edit sends none. If the action throws after a write, that write stays applied and `batch.failure()` signals the failure.

Use a separate [recorded transaction](../../VMF-Tutorial-04/README.md) to undo both writes together. To update another player, [flush a Sync session](sync.md).
