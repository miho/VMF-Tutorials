import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const changes = dusk.vmfChanges;
changes.start();
dusk.title = "Afterglow";
changes.stop();
dusk.title = "Night";
console.log("Recorded:", changes.history.length);
console.log("Now:", dusk.title);
