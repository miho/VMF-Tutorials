import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const changes = dusk.vmfChanges;
const stop = changes.afterEdit(batch =>
    console.log(batch.changes.length + " changes -> " + dusk.title));
try {
    changes.edit(() => {
        dusk.title = "Afterglow";
        changes.edit(() => { dusk.title = "Night"; });
    });
} finally {
    stop();
}
