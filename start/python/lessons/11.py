import sys
from pathlib import Path

from vmf_runtime import Journal, JournalRecorder, UndoHistory

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Track

original = Track(id="t2", title="Dusk")
journal = Journal[Track](ModelSnapshot.registry, "radio", 1, "start")
working = journal.copy_checkpoint(original, 0)
with UndoHistory.open(working) as history, JournalRecorder.open(working, journal) as recorder:
    working.title = "Afterglow"
    recorder.publish_frame()
    history.undo()
    recorder.publish_frame()
    history.redo()
    text = recorder.finish()

model, sequence = journal.replay(original, 0, text)
print(original.title, "->", model.title, "at", sequence)
