import { ModelSnapshot, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const json = ModelSnapshot.writePlain(dusk, Track);
console.log(json);
const restored = ModelSnapshot.readPlain(json, Track);
console.log(restored.title);
