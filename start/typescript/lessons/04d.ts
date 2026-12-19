import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const changes = dusk.vmfChanges;
const stop = changes.afterEdit(batch => console.log("Failed:", batch.failed));
try {
    changes.edit(() => {
        dusk.title = "Night";
        throw new Error("Import interrupted");
    });
} catch (error) {
    if (!(error instanceof Error) || error.message !== "Import interrupted") throw error;
    console.log("Title:", dusk.title);
} finally {
    stop();
}
