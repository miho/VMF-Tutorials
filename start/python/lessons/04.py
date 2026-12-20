import sys
from pathlib import Path

from vmf_runtime import UndoHistory

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04.model import Node

root = Node(name="Draft")
child = Node(name="Appendix")

with UndoHistory.open(root, 100) as history:
    with root.vmf_changes.edit():
        root.name = "Published"
        root.children.add(child)

    history.undo()
    print(f"Undo: {root.name} (children: {len(root.children)})")
    history.redo()
    print(f"Redo: {root.name} (children: {len(root.children)})")
    print("Same child instance:", root.children[0] is child)

    history.undo()
    root.name = "Revised"
    print("Redo available after a new edit:", history.can_redo)
