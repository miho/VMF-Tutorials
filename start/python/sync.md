# Sync two playlists

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](lessons/12.md) · [Next](lessons/13b.md)

**Preview** · The left player owns track `a` and the right owns `b`. Both start as **Dusk** with ID `t2`. Map the titles and rename the left track.

```python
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
```

After [Python setup](README.md#run-the-player), run [sync.py](sync.py) from `start`. On Windows replace `.venv/bin/python` with `.\.venv\Scripts\python.exe`.

```sh
.venv/bin/python python/sync.py
```

```text
Before flush: Dusk
After flush: Afterglow
```

The first flush copies the title to the track with the same ID. Selections stay local. Try editing `b` and printing the title of `a`.

[Resolve a conflict](lessons/13b.md) · [Sync two different models](../../VMF-Tutorial-21/README.md)
