# Batch edits

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Rename **Dusk** and select it. Subscribe on the playlist to refresh once with the final title.

```typescript
const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);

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

After [TypeScript setup](README.md#run-the-player), run [edit.ts](edit.ts) from `start`.

```sh
npx tsc -p typescript
node build/js/typescript/edit.js
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. The completion listener runs once for both. Move the rename just above the edit and run again. The batch now contains only the selection.

For rollback, place the [standalone `edit` command](lessons/04.md) inside `changes.edit`. Only committed writes reach the batch.
