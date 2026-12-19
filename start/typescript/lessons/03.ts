import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const first = new Playlist(), second = new Playlist();
first.tracks.add(dusk);
second.tracks.add(dusk);
console.log("First list:", first.tracks.count);
console.log("New owner:", dusk.playlist === second);
