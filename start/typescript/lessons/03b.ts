import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
player.currentTrack = dusk;
player.tracks.at(0)!.title = "Afterglow";
console.log(player.currentTrack.title);
player.currentTrack = null;
console.log("Tracks:", player.tracks.count);
