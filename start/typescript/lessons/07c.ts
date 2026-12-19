import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const a = Object.assign(new Track(), { title: "Dusk" });
const b = Object.assign(new Track(), { title: "Dusk" });
console.log("Same object:", a === b);
console.log("Same content:", a.contentEquals(b));
