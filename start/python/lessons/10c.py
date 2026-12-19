import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Playlist, Track

dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk], current_track=dusk)
data = ModelSnapshot.write(player)
print(data)
restored = ModelSnapshot.read(data, Playlist)
print("Same track:", restored.current_track is restored.tracks.at(0))
