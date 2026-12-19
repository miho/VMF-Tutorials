# Batch edits in TypeScript

[First project](../README.md) · [Java](../java/edit.md) · [C#](../csharp/edit.md) · **TypeScript** · [Python](../python/edit.md)

**Preview** · Rename a track and select it. The player should refresh once, with the final title. Subscribe on the playlist so `afterEdit` sees changes to its tracks too.

```typescript
const changes = player.vmfChanges;
const stop = changes.afterEdit(batch => {
    if (batch.failed) return;
    console.log(batch.changes.length + " changes -> " + player.currentTrack?.title);
});
try {
    changes.edit(() => {
        dusk.title = "Afterglow";
        player.currentTrack = dusk;
    });
} finally {
    stop();
}
```

After [TypeScript setup](README.md#run-the-player), run [the example](edit.ts) from `start`. After editing the source, run `npx tsc -p typescript` to recompile.

```sh
node build/js/typescript/edit.js
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. Nested `changes.edit` calls on the same root share one batch. An empty edit sends none. If the action throws after a write, that write stays applied and `batch.failed` signals the failure.

The standalone `vmf.edit` handles undo and rollback. Wrap it in `changes.edit` to observe committed writes. To update another player, [flush a Sync session](sync.md).
