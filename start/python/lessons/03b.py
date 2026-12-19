import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk])
player.current_track = dusk
player.tracks.at(0).title = "Afterglow"
print(player.current_track.title)
player.current_track = None
print("Tracks:", len(player.tracks))
