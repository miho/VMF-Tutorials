import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const track = new Track();
track.title = "";
const [issue] = track.validate();
console.log(issue.modelPath, issue.modelCode);
track.title = "Dusk";
console.log("Issues:", track.validate().length);
