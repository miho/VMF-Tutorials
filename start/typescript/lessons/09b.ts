import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const track = new Track();
const names = track.vmfType.properties.map(p => p.name);
for (const name of names.sort()) console.log(name);
