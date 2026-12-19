import sys
from pathlib import Path

from vmf_runtime import Journal

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Track

original = Track(id="t2", title="Dusk")
journal = Journal[Track](ModelSnapshot.registry, "radio", 1, "start")


def rename(working):
    working.title = "Afterglow"


frame = journal.record_frame(original, 0, rename)
model, sequence = journal.replay(original, 0, frame)
print(original.title, "->", model.title, "at", sequence)
