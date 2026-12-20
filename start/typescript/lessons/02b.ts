import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
const changes = player.vmfChanges;
const local = changes.addListener(c => console.log("Local:", c.property), "local");
const tree = changes.addListener(c => console.log("Tree:", c.property), "recursive");
try {
    dusk.title = "Afterglow";
    player.currentTrack = dusk;
} finally {
    tree();
    local();
}
