# Your first playlist in TypeScript

[All guides](../README.md) · [Java](../java/README.md) · [C#](../csharp/README.md) · **TypeScript** · [Python](../python/README.md)

Create two tracks, save a selection and check that it still points to the second track after loading. [Shared model](../src/main/vmf/radio/vmfmodel/Playlist.java) · [Full program](main.ts)

[Build a track](lessons/01.md) · [Batch edits](edit.md) · [Sync an outline](sync.md)

## Run the player

Use **JDK 21** for generation and **Node.js 22+ with npm** for the player. The [lockfile](../package-lock.json) resolves `@mihosoft/vmf-runtime` from npm and pins the Node types and compiler. It installs `@mihosoft/vmf-sync` from the [0.7.0 release archive](https://github.com/miho/VMF/releases/tag/v0.7.0) and verifies its SHA-512 digest.

From the root of [VMF-Tutorials](../../README.md), open `start`.

**macOS or Linux**

```sh
cd start
sh gradlew vmfGenModelSources
npm ci
npm start
```

**Windows PowerShell**

```powershell
cd start
.\gradlew.bat vmfGenModelSources
npm ci
npm start
```

Look for `Now playing: Dusk` and the new file `build/typescript.json`.

[main.ts](main.ts) imports `Playlist`, `Track` and `ModelSnapshot` from `../build/generated-src/vmf-main-typescript/radio/model.g.js`. The generator writes `model.g.ts`. With [NodeNext](tsconfig.json), the import names the emitted `.js` file. Run `npm start` to compile and run again.

## Build the playlist

Set the track properties on ordinary class instances. The generated `tracks` collection has `add` and `at` methods.

```typescript
const daybreak = new Track();
daybreak.id = "t1";
daybreak.title = "Daybreak";
const dusk = new Track();
dusk.id = "t2";
dusk.title = "Dusk";
const playlist = new Playlist();
playlist.tracks.add(daybreak);
playlist.tracks.add(dusk);
playlist.currentTrack = dusk;
```

After the second `add`, `dusk.playlist === playlist`. Assigning `currentTrack` selects the existing object.

## Save and reopen

Use the generated `ModelSnapshot` for the JSON and Node's `node:fs` for the file. Pass the `Playlist` constructor so the reader can build real model instances.

```typescript
const output = "build/typescript.json";
writeFileSync(output, ModelSnapshot.write(playlist));

const input = process.argv[2] ?? output;
const restored = ModelSnapshot.read(readFileSync(input, "utf8"), Playlist);
```

In the file, `"currentTrack":"t2"` refers to the track with `"id":"t2"`. `restored.currentTrack === restored.tracks.at(1)` checks object identity. The player also checks the track's owner. Use `contentEquals` when you want to compare model values.

## Try an edit

Add these lines at the end of the program, after the identity check. Run it again.

```typescript
current.title = "Afterglow";
console.log(restored.tracks.at(1)?.title);
```

The second line prints `Afterglow`. You edited the selection and read the change through the list. The file still says `Dusk` because the player saved it before the edit.

[Build a track](lessons/01.md) · [Exchange a playlist](../README.md#exchange-a-playlist) · [Explore the TypeScript API](https://github.com/miho/VMF/blob/v0.7.0/docs/targets/typescript.md)
