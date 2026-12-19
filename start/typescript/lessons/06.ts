import { ModelSnapshot, Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const day = Object.assign(new Track(), { title: "Daybreak" });
const dusk = Object.assign(new Track(), { title: "Dusk" });
const player = new Playlist();
player.tracks.add(day);
player.tracks.add(dusk);
player.currentTrack = dusk;

for (const item of ModelSnapshot.traverse(player, "containmentTree")) {
    if (item instanceof Track) console.log(item.title);
}
