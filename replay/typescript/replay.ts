import { readFileSync, writeFileSync } from "node:fs";
import { Journal, JournalRecorder } from "@mihosoft/vmf-runtime";
import { Arrow, Diagram, ModelSnapshot, Step } from "../build/generated-src/vmf-main-typescript/flow/model.g.js";

function idOf(item: object) {
    if (item instanceof Step) return "step/" + item.id;
    if (item instanceof Arrow) return "arrow/" + JSON.stringify([item.from!.id, item.to!.id]);
    return "diagram";
}

const [source, destination, name] = process.argv.slice(2);
const file = JSON.parse(readFileSync(source, "utf8"));
const journal = new Journal<Diagram>(ModelSnapshot.registry, "flow", 1, file.checkpointId, { idOf });
let live = ModelSnapshot.read(JSON.stringify(file.checkpoint), Diagram);
for (const [sequence, entry] of file.frames.entries()) {
    live = journal.replay(live, sequence, JSON.stringify(entry.journal)).model;
}

const recorder = JournalRecorder.open(live, journal, file.frames.length);
try {
    const step = live.steps.at(0)!;
    live.vmfChanges.edit(() => {
        step.name = name;
        step.x += 80;
        step.y += 40;
    });
    file.frames.push({ label: "TypeScript · " + name, journal: JSON.parse(recorder.finish()) });
} finally {
    recorder.close();
}
writeFileSync(destination, JSON.stringify(file));
