import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

dusk = Track(title="Dusk")
changes = dusk.vmf_changes
stop = changes.after_edit(
    lambda batch: print(len(batch.changes), "changes ->", dusk.title))
try:
    with changes.edit():
        dusk.title = "Afterglow"
        with changes.edit():
            dusk.title = "Night"
finally:
    stop()
