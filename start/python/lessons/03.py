import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(id="t2", title="Dusk")
first = Playlist(tracks=[dusk], current_track=dusk)
second = Playlist()
second.tracks.add(dusk)

print("First list:", len(first.tracks))
print("New owner:", dusk.playlist is second)
print("Still selected:", first.current_track is dusk)
first.current_track = None
