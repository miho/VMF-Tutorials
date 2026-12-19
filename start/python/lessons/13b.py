import sys
from pathlib import Path

from vmf_sync import SyncMapping

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track, TrackProperties

a = Track(id="t2", title="Dusk")
b = Track(id="t2", title="Dusk")
left = Playlist(tracks=[a])
right = Playlist(tracks=[b])
rules = SyncMapping(
    left, left.tracks, TrackProperties.id, lambda key: Track(id=key),
    right, right.tracks, TrackProperties.id, lambda key: Track(id=key),
)
rules.field("title", TrackProperties.title, TrackProperties.title)

with rules.open("both", "reject") as session:
    a.title = "Dawn"
    b.title = "Night"
    conflict = session.flush()
    if conflict.ok or conflict.writes != 0:
        raise AssertionError("Expected a conflict")
    print("Conflict:", conflict.writes, "writes")

    a.title = "Dusk"  # Withdraw the left edit. The right edit is still pending.
    if not session.flush().ok:
        raise AssertionError("Retry failed")
    print("Retry:", a.title)
