import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const player = new Playlist();
const stop = player.vmfChanges.addListener(change => {
    if (change.property === "tracks" && change.kind === "add") {
        console.log("Add at", change.indices?.[0]);
    }
}, "local");
try {
    player.tracks.add(Object.assign(new Track(), { title: "Dusk" }));
} finally {
    stop();
}
