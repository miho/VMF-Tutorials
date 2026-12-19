# Sync two playlists in Python

[First project](../README.md) · [Java](../java/sync.md) · [C#](../csharp/sync.md) · [TypeScript](../typescript/sync.md) · **Python**

**Preview** · The left player owns track `a`, the right player owns `b`. Both start with ID `t2` and title **Dusk**. The [mapping](sync.py) matches IDs and shares titles. Selections stay local.

```python
rules = SyncMapping(
    left, left.tracks, TrackProperties.id, lambda key: Track(id=key),
    right, right.tracks, TrackProperties.id, lambda key: Track(id=key),
)
rules.field("title", TrackProperties.title, TrackProperties.title)

with rules.open("both", "reject") as session:
    a.title = "Afterglow"
    result = session.flush()
    if not result.ok:
        raise ValueError(result.issues)
```

After [Python setup](README.md#run-the-player), run the example from `start`. It uses `mihosoft-vmf-sync` 0.6.0. On Windows use `.\.venv\Scripts\python.exe` in place of `.venv/bin/python`.

```sh
.venv/bin/python python/sync.py
```

```text
Before flush: Dusk
After flush: Afterglow
Conflict: 0 writes
Retry: Night
```

An [edit batch](edit.md) ends locally. `session.flush()` propagates pending changes. When the players choose **Dawn** and **Night**, the flush reports a conflict and writes nothing. Restore the left title to **Afterglow** and flush again. The right edit now wins.

[Map two different models](https://github.com/miho/VMF/tree/v0.6.0/examples/sync)
