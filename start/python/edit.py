import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04b.model import Node

root = Node(name="Draft")
child = Node(name="Appendix")


def refresh(batch):
    if batch.failed:
        return
    names = [c.property for c in batch.changes]
    print(f"Batch: [{', '.join(names)}]")
    print(f"Refresh: {root.name} ({root.children[0].name})")


changes = root.vmf_changes
live = changes.add_listener(lambda c: print("Changed:", c.property), "local")
done = changes.after_edit(refresh)
try:
    with changes.edit():
        root.name = "Published"
        root.children.add(child)
finally:
    done()
    live()
