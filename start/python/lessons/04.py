import sys
from pathlib import Path

from vmf_runtime import edit

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04.model import Node

root = Node(name="Draft")
child = Node(name="Appendix")

changes = root.vmf_changes
changes.start()
try:
    with edit(root):
        root.name = "Published"
        root.children.add(child)
finally:
    changes.stop()
command, = changes.history
command.undo()
print(f"Undo: {root.name} (children: {len(root.children)})")
command.redo()
print(f"Redo: {root.name} (children: {len(root.children)})")
