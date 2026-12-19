import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

dusk = Track(title="Dusk")
view = dusk.as_read_only()
print(view.title)
dusk.title = "Afterglow"
print(view.title)
