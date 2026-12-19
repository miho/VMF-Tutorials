import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

player = Playlist()


def show_insert(change):
    if change.property == "tracks" and change.kind == "add":
        print("Add at", change.indices[0])


stop = player.vmf_changes.add_listener(show_insert, "local")
try:
    player.tracks.add(Track(title="Dusk"))
finally:
    stop()
