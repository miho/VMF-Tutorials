import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);
const stop = player.vmfChanges.addListener(
    change => console.log(change.property), "recursive");
try {
    dusk.title = "Afterglow";
    player.currentTrack = dusk;
} finally {
    stop();
}
