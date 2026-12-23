import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04b.model import Node
from vmf_runtime import atomic_edit, UndoHistory

root = Node(name="Draft")
appendix = Node(name="Appendix")
changes = root.vmf_changes
done = changes.after_edit(lambda batch: print("Failed:", batch.failed))
failure = RuntimeError("Missing approval")


def publish():
    root.name = "Published"
    root.children.add(appendix)
    raise failure


try:
    with UndoHistory.open(root) as history:
        try:
            with changes.edit():
                publish()
        except RuntimeError as error:
            if error is not failure:
                raise
            print(f"{root.name} (children: {len(root.children)})")
        history.undo()
        print(f"After undo: {root.name} (children: {len(root.children)})")

        try:
            with changes.edit(), atomic_edit(root):
                publish()
        except RuntimeError as error:
            if error is not failure:
                raise
            print(f"After rollback: {root.name} (children: {len(root.children)})")
            print("Can redo:", history.can_redo)
finally:
    done()
