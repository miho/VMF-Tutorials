import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Playlist, Track

day = Track(title="Daybreak")
dusk = Track(title="Dusk")
player = Playlist(tracks=[day], current_track=dusk)

for mode in ("containment_tree", "unique_node"):
    nodes = ModelSnapshot.traverse(player, mode)
    titles = sorted(t.title for t in nodes if isinstance(t, Track))
    print(mode + ":", ", ".join(titles))
