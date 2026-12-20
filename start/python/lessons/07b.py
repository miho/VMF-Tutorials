import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk], current_track=dusk)
draft = player.deep_copy()
dusk.title = "Afterglow"
print("Original:", dusk.title)
print("Draft:", draft.tracks.at(0).title)
print("Draft selects its own track:", draft.current_track is draft.tracks[0])
