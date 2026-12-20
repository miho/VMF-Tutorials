import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track, TrackProperties

title = TrackProperties.title
day = Track(title="  Daybreak")
dusk = Track(title="Dusk  ")
for track in [day, dusk]:
    title.set(track, title.get(track).strip())
    print(f"[{track.title}]")
