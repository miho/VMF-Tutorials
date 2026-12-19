import { ModelSnapshot, Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
player.currentTrack = dusk;
for (const use of ModelSnapshot.findUsages(player, dusk)) {
    console.log(use.property.name);
}
