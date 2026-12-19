import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const first = new Playlist(), second = new Playlist();
first.tracks.add(dusk);
first.currentTrack = dusk;
second.tracks.add(dusk);

console.log("First list:", first.tracks.count);
console.log("New owner:", dusk.playlist === second);
console.log("Still selected:", first.currentTrack === dusk);
first.currentTrack = null;
