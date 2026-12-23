import { Journal, JournalRecorder, UndoHistory } from "@mihosoft/vmf-runtime";
import { ModelSnapshot, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const original = Object.assign(new Track(), { id: "t2", title: "Dusk" });
const journal = new Journal<Track>(ModelSnapshot.registry, "radio", 1, "start");
const working = journal.copyCheckpoint(original, 0);
const history = UndoHistory.open(working);
const recorder = JournalRecorder.open(working, journal);
try {
    working.title = "Afterglow";
    recorder.publishFrame();
    history.undo();
    recorder.publishFrame();
    history.redo();
    const text = recorder.finish();
    const { model, sequence } = journal.replay(original, 0, text);
    console.log(original.title + " -> " + model.title, "at", sequence);
} finally {
    recorder.close();
    history.close();
}
