import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const view = dusk.asReadOnly();
console.log(view.title);
dusk.title = "Afterglow";
console.log(view.title);
