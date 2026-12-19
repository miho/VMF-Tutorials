import { Journal } from "@mihosoft/vmf-runtime";
import { ModelSnapshot, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const original = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const journal = new Journal<Track>(ModelSnapshot.registry, "radio", 1, "start");
const frame = journal.recordFrame(original, 0, working => {
    working.title = "Afterglow";
});
const { model, sequence } = journal.replay(original, 0, frame);
console.log(original.title + " -> " + model.title, "at", sequence);
