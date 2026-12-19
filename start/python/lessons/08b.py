import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk], current_track=dusk)

with ModelSnapshot.index_references(player) as index:
    use, = index.find_usages(dusk)
    print(use.property.name)
    player.current_track = None
    print("Uses:", len(index.find_usages(dusk)))
