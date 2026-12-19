import { ModelSnapshot, Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
player.currentTrack = dusk;
const json = ModelSnapshot.write(player);
console.log(json);
const restored = ModelSnapshot.read(json, Playlist);
console.log("Same track:", restored.currentTrack === restored.tracks.at(0));
