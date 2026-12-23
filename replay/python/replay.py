"""Run from the replay project with the generated models and wheel on PYTHONPATH."""
import json
import sys
from pathlib import Path

from flow.model import Arrow, Diagram, ModelSnapshot, Step
from vmf_runtime import Journal, JournalRecorder


def object_id(item):
    if isinstance(item, Step):
        return "step/" + item.id
    if isinstance(item, Arrow):
        ends = [item.from_.id, item.to.id]
        return "arrow/" + json.dumps(ends, ensure_ascii=False, separators=(",", ":"))
    return "diagram"


source, destination, name = sys.argv[1:]
file = json.loads(Path(source).read_text(encoding="utf-8"))
journal = Journal[Diagram](ModelSnapshot.registry, "flow", 1, file["checkpointId"], id_of=object_id)
live = ModelSnapshot.read(json.dumps(file["checkpoint"]), Diagram)
for sequence, entry in enumerate(file["frames"]):
    live, _ = journal.replay(live, sequence, json.dumps(entry["journal"]))

with JournalRecorder.open(live, journal, len(file["frames"])) as recorder:
    step = live.steps[0]
    with live.vmf_changes.edit():
        step.name = name
        step.x += 80
        step.y += 40
    file["frames"].append({"label": "Python · " + name, "journal": json.loads(recorder.finish())})

Path(destination).write_text(json.dumps(file, ensure_ascii=False), encoding="utf-8")
