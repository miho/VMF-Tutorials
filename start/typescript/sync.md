# Sync two playlists

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](lessons/12.md) · [Next](lessons/13b.md)

**Preview** · The left player owns track `a` and the right owns `b`. Both start as **Dusk** with ID `t2`. Map the titles and rename the left track.

```typescript
const rules = new SyncMapping(
    { root: left, items: left.tracks, key: TrackProperties.id, create },
    { root: right, items: right.tracks, key: TrackProperties.id, create },
);
rules.field("title", TrackProperties.title, TrackProperties.title);

const session = rules.open("both", "reject");
try {
    a.title = "Afterglow";
    console.log("Before flush: " + b.title);
    const result = session.flush();
    if (!result.ok) throw new Error(result.issues[0].code);
    console.log("After flush: " + b.title);
    if (left.currentTrack !== a || right.currentTrack != null) throw new Error("Selections must stay local");
} finally {
    session.close();
}
```

After [TypeScript setup](README.md#run-the-player), run [sync.ts](sync.ts) from `start`.

```sh
npx tsc -p typescript
node build/js/typescript/sync.js
```

```text
Before flush: Dusk
After flush: Afterglow
```

The first flush copies the title to the track with the same ID. Selections stay local. Try editing `b` and printing the title of `a`.

[Resolve a conflict](lessons/13b.md) · [Sync two different models](../../VMF-Tutorial-21/README.md)
