import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

dusk = Track(title="Dusk")
changes = dusk.vmf_changes
changes.start()
dusk.title = "Afterglow"
changes.stop()
dusk.title = "Night"
print("Recorded:", len(changes.history))
print("Now:", dusk.title)
