import sys
from pathlib import Path

from vmf_sync import SyncMapping

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "build/generated-src/vmf-main-python"))
from radio.model import Playlist, Track, TrackProperties

a = Track(id="t2", title="Dusk")
b = Track(id="t2", title="Dusk")
left = Playlist(tracks=[a])
left.current_track = a
right = Playlist(tracks=[b])
rules = SyncMapping(
    left, left.tracks, TrackProperties.id, lambda key: Track(id=key),
    right, right.tracks, TrackProperties.id, lambda key: Track(id=key),
)
rules.field("title", TrackProperties.title, TrackProperties.title)

with rules.open("both", "reject") as session:
    a.title = "Afterglow"
    print("Before flush:", b.title)
    result = session.flush()
    if not result.ok:
        raise ValueError(result.issues)
    print("After flush:", b.title)

    a.title = "Dawn"
    b.title = "Night"
    conflict = session.flush()
    if conflict.ok or conflict.writes != 0:
        raise AssertionError("Expected a conflict")
    print("Conflict:", conflict.writes, "writes")

    a.title = "Afterglow"  # Withdraw the left edit. The right edit is still pending.
    if not session.flush().ok:
        raise AssertionError("Retry failed")
    if left.current_track is not a or right.current_track is not None:
        raise AssertionError("Selections must stay local")
    print("Retry:", a.title)
