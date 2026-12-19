import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

dusk = Track(id="t2", title="Dusk")
print(dusk.id, "plays", dusk.title)
