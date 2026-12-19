# Batch edits in Python

[First project](../README.md) · [Java](../java/edit.md) · [C#](../csharp/edit.md) · [TypeScript](../typescript/edit.md) · **Python**

**Preview** · Rename a track and select it. The player should refresh once, with the final title. Subscribe on the playlist so `after_edit` sees changes to its tracks too.

```python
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

After [Python setup](README.md#run-the-player), run [the example](edit.py) from `start`. On Windows use `.\.venv\Scripts\python.exe` in place of `.venv/bin/python`.

```sh
.venv/bin/python python/edit.py
```

```text
2 changes -> Afterglow
```

Ordinary listeners still see each write. Nested `changes.edit` calls on the same root share one batch. An empty edit sends none. If the action throws after a write, that write stays applied and `batch.failure` signals the failure.

The standalone `vmf.edit` handles undo and rollback. Wrap it in `changes.edit` to observe committed writes. To update another player, [flush a Sync session](sync.md).
