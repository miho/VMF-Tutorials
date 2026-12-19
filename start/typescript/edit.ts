import { Playlist, Track } from "../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);

const changes = player.vmfChanges;
const stop = changes.afterEdit(batch => {
    if (batch.failed) return;
    console.log(batch.changes.length + " changes -> " + player.currentTrack?.title);
});
try {
    changes.edit(() => {
        dusk.title = "Afterglow";
        player.currentTrack = dusk;
    });
} finally {
    stop();
}
