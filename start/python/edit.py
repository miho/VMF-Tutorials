import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk])


def refresh(batch):
    if batch.failure is not None:
        return
    print(f"{len(batch.changes)} changes -> {player.current_track.title}")


changes = player.vmf_changes
stop = changes.after_edit(refresh)
try:
    with changes.edit():
        dusk.title = "Afterglow"
        player.current_track = dusk
finally:
    stop()
