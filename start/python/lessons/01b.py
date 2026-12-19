import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track, TrackProperties

dusk = Track(title="Dusk")
title = TrackProperties.title
title.set(dusk, title.get(dusk) + " (live)")
print(dusk.title)
