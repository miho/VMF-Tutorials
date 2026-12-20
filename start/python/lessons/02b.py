import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track

dusk = Track(title="Dusk")
player = Playlist(tracks=[dusk])
changes = player.vmf_changes
local = changes.add_listener(lambda c: print("Local:", c.property), "local")
tree = changes.add_listener(lambda c: print("Tree:", c.property), "recursive")
try:
    dusk.title = "Afterglow"
    player.current_track = dusk
finally:
    tree()
    local()
