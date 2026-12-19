import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk])
stop = player.vmf_changes.add_listener(
    lambda change: print(change.property), "recursive")
try:
    dusk.title = "Afterglow"
    player.current_track = dusk
finally:
    stop()
