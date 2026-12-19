import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(title="Dusk")
first = Playlist(tracks=[dusk])
second = Playlist()
second.tracks.add(dusk)
print("First list:", len(first.tracks))
print("New owner:", dusk.playlist is second)
