import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

track = Track()
for name in sorted(p.name for p in track.vmf_type.properties):
    print(name)
