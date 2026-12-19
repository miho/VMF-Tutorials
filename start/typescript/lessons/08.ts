import { ModelSnapshot, Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
player.currentTrack = dusk;

const index = ModelSnapshot.indexReferences(player);
try {
    const [use] = index.findUsages(dusk);
    console.log(use.property.name);
    player.currentTrack = null;
    console.log("Uses:", index.findUsages(dusk).length);
} finally {
    index.close();
}
