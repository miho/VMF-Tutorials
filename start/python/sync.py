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
    if left.current_track is not a or right.current_track is not None:
        raise AssertionError("Selections must stay local")
