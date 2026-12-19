# Batch edits

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Rename **Dusk** and select it. Subscribe on the playlist to refresh once with the final title.

```python
dusk = Track(id="t2", title="Dusk")
player = Playlist(tracks=[dusk])


def refresh(batch):
    if batch.failure is not None:
        return
    print(f"{len(batch.changes)} changes -> {player.current_track.title}")


changes = player.vmf_changes
stop = changes.after_edit(refresh)
try:
    with changes.edit():
        dusk.title = "Afterglow"
        player.current_track = dusk
finally:
    stop()
```

After [Python setup](README.md#run-the-player), run [edit.py](edit.py) from `start`. On Windows replace `.venv/bin/python` with `.\.venv\Scripts\python.exe`.

```sh
.venv/bin/python python/edit.py
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. The completion listener runs once for both. Move the rename just above the edit and run again. The batch now contains only the selection.

For rollback, place the [standalone `edit` command](lessons/04.md) inside `changes.edit()`. Only committed writes reach the batch.
