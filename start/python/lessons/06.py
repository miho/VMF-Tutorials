import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Playlist, Track

day = Track(title="Daybreak")
dusk = Track(title="Dusk")
player = Playlist(tracks=[day, dusk], current_track=dusk)

for item in ModelSnapshot.traverse(player, "containment_tree"):
    if isinstance(item, Track):
        print(item.title)
