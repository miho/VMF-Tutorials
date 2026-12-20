import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
player.currentTrack = dusk;
const draft = player.deepCopy();
dusk.title = "Afterglow";
console.log("Original:", dusk.title);
console.log("Draft:", draft.tracks.at(0)!.title);
console.log("Draft selects its own track:", draft.currentTrack === draft.tracks.at(0));
