import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04.model import Node

root = Node(name="Draft")
changes = root.vmf_changes
changes.start()
root.name = "Published"
changes.stop()
root.name = "Revised"

for command in changes.history:
    for change in command.changes:
        print("Recorded:", change.old_value, "->", change.new_value)
print("Now:", root.name)
