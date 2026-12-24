"""Run from the replay project with the generated models and wheel on PYTHONPATH."""
import json
import sys
from pathlib import Path

from flow.model import Diagram, ModelSnapshot
from vmf_runtime import Journal, JournalRecorder

source, destination, name = sys.argv[1:]
file = json.loads(Path(source).read_text(encoding="utf-8"))
journal = Journal[Diagram](ModelSnapshot.registry, "flow", 2, file["checkpointId"])
live = ModelSnapshot.read(json.dumps(file["checkpoint"]), Diagram)
for sequence, entry in enumerate(file["frames"]):
    live, _ = journal.replay(live, sequence, json.dumps(entry["journal"]))

with JournalRecorder.open(live, journal, len(file["frames"])) as recorder:
    step = live.steps[0]
    with live.vmf_changes.atomic_edit():
        step.name = name
        step.x += 80
        step.y += 40
        step.require_valid()
    file["frames"].append({"label": "Python · " + name, "journal": json.loads(recorder.publish_segment())})

Path(destination).write_text(json.dumps(file, ensure_ascii=False), encoding="utf-8")
