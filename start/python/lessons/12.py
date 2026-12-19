import sys
from pathlib import Path

from vmf_runtime import SnapshotProtobuf

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import ModelSnapshot, Playlist, Track

track = Track(id="t4", title="Noon")
player = Playlist(tracks=[track], current_track=track)

registry = ModelSnapshot.registry
data = SnapshotProtobuf.write(player, registry)
Path("build/python.pb").write_bytes(data)
source = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else data
restored = SnapshotProtobuf.read(source, Playlist, registry)
if restored.current_track is None or restored.current_track is not restored.tracks[0]:
    raise AssertionError("Selection lost")
print("Protobuf:", restored.current_track.title)
