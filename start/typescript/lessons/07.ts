import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const view = dusk.asReadOnly();
const copy = dusk.deepCopy();
console.log("Same content:", dusk.contentEquals(copy));
dusk.title = "Afterglow";
console.log(`View: ${view.title}, copy: ${copy.title}`);
