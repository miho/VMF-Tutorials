import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial04b.model import Node

root = Node(name="Draft")

changes = root.vmf_changes
done = changes.after_edit(lambda batch: print("Failed:", batch.failed))
try:
    with changes.edit():
        root.name = "Published"
        raise RuntimeError("Missing appendix")
except RuntimeError:
    print(f"{root.name} (children: {len(root.children)})")
finally:
    done()
