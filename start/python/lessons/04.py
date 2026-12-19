import sys
from pathlib import Path

from vmf_runtime import edit

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk])

changes = player.vmf_changes
changes.start()
try:
    with edit(player):
        dusk.title = "Afterglow"
        player.current_track = dusk
finally:
    changes.stop()
command, = changes.history
command.undo()
print(f"Undo: {dusk.title}, selected: {player.current_track is not None}")
command.redo()
print(f"Redo: {dusk.title}, selected: {player.current_track is dusk}")
