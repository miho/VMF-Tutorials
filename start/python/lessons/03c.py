import sys
from pathlib import Path

from vmf_runtime import ChangeRecorder

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04.model import Node

root = Node(name="Draft")
with ChangeRecorder.open(root) as recorder:
    root.name = "Published"
    saved = recorder.publish_transaction()
root.name = "Revised"

for change in saved.changes:
    print("Recorded:", change.old_value, "->", change.new_value)
print("Now:", root.name)
print("Can undo the saved rename:", saved.can_undo)
