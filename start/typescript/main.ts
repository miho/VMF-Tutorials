import { readFileSync, writeFileSync } from "node:fs";
import { ModelSnapshot, Playlist, Track } from "../build/generated-src/vmf-main-typescript/radio/model.g.js";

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

const output = "build/typescript.json";
writeFileSync(output, ModelSnapshot.write(playlist));

const input = process.argv[2] ?? output;
const restored = ModelSnapshot.read(readFileSync(input, "utf8"), Playlist);
const current = restored.currentTrack;
if (!current || current !== restored.tracks.at(1) || current.playlist !== restored) {
    throw new Error("Expected the second track in the restored playlist");
}
console.log(`Now playing: ${current.title}`);
