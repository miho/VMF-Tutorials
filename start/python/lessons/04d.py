import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

dusk = Track(title="Dusk")
changes = dusk.vmf_changes
stop = changes.after_edit(lambda batch: print("Failed:", batch.failed))
try:
    with changes.edit():
        dusk.title = "Night"
        raise RuntimeError("Import interrupted")
except RuntimeError:
    print("Title:", dusk.title)
finally:
    stop()
