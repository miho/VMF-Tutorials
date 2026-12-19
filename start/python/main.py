import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Playlist, Track

daybreak = Track(id="t1", title="Daybreak")
dusk = Track(id="t2", title="Dusk")
playlist = Playlist(tracks=[daybreak, dusk])
playlist.current_track = dusk

output = Path("build/python.json")
output.write_text(ModelSnapshot.write(playlist), encoding="utf-8")

input_file = Path(sys.argv[1]) if len(sys.argv) > 1 else output
restored = ModelSnapshot.read(input_file.read_text(encoding="utf-8"), Playlist)
current = restored.current_track
if current is None or current is not restored.tracks.at(1) or current.playlist is not restored:
    raise AssertionError("Expected the second track in the restored playlist")
print(f"Now playing: {current.title}")
