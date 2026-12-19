import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Track

dusk = Track(title="Dusk")
data = ModelSnapshot.write_plain(dusk, Track)
print(data)
restored = ModelSnapshot.read_plain(data, Track)
print(restored.title)
