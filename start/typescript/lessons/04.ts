import { edit } from "@mihosoft/vmf-runtime";
import { Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const player = new Playlist();
player.tracks.add(dusk);

const changes = player.vmfChanges;
changes.start();
try {
    edit(player, () => {
        dusk.title = "Afterglow";
        player.currentTrack = dusk;
    });
} finally {
    changes.stop();
}
const [command] = changes.history;
command.undo();
console.log(`Undo: ${dusk.title}, selected: ${player.currentTrack !== null}`);
command.redo();
console.log(`Redo: ${dusk.title}, selected: ${player.currentTrack === dusk}`);
