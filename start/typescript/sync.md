# Sync two playlists in TypeScript

[First project](../README.md) · [Java](../java/sync.md) · [C#](../csharp/sync.md) · **TypeScript** · [Python](../python/sync.md)

**Preview** · The left player owns track `a`, the right player owns `b`. Both start with ID `t2` and title **Dusk**. The [mapping](sync.ts) matches IDs and shares titles. Selections stay local.

```typescript
const create = (id: string) => Object.assign(new Track(), { id });
const rules = new SyncMapping(
    { root: left, items: left.tracks, key: TrackProperties.id, create },
    { root: right, items: right.tracks, key: TrackProperties.id, create },
);
rules.field("title", TrackProperties.title, TrackProperties.title);

const session = rules.open("both", "reject");
try {
    a.title = "Afterglow";
    const result = session.flush();
    if (!result.ok) throw new Error(result.issues[0].code);
} finally {
    session.close();
}
```

After [TypeScript setup](README.md#run-the-player), run the example from `start`. It uses `@mihosoft/vmf-sync` 0.6.0. After editing the source, run `npx tsc -p typescript` to recompile.

```sh
node build/js/typescript/sync.js
```

```text
Before flush: Dusk
After flush: Afterglow
Conflict: 0 writes
Retry: Night
```

An [edit batch](edit.md) ends locally. `session.flush()` propagates pending changes. When the players choose **Dawn** and **Night**, the flush reports a conflict and writes nothing. Restore the left title to **Afterglow** and flush again. The right edit now wins.

[Map two different models](https://github.com/miho/VMF/tree/v0.6.0/examples/sync)
