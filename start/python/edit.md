# Batch edits and refresh once

[All topics](../../README.md#topics) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Clicking **Publish** renames the draft and adds an appendix. When the name changes, the appendix is still missing. When should the tree redraw?

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [edit.py](edit.py)

```python
root = Node(name="Draft")
child = Node(name="Appendix")


def refresh(batch):
    if batch.failed:
        return
    names = [c.property for c in batch.changes]
    print(f"Batch: [{', '.join(names)}]")
    print(f"Refresh: {root.name} ({root.children[0].name})")


changes = root.vmf_changes
live = changes.add_listener(lambda c: print("Changed:", c.property), "local")
done = changes.after_edit(refresh)
try:
    with changes.edit():
        root.name = "Published"
        root.children.add(child)
finally:
    done()
    live()
```

After [Python setup](README.md#run-the-player), run this from `start`. On Windows replace `.venv/bin/python` with `.\.venv\Scripts\python.exe`.

```sh
.venv/bin/python python/edit.py
```

```text
Changed: name
Changed: children
Batch: [name, children, parent]
Refresh: Published (Appendix)
```

The local listener sees each write to the root. The batch also includes the child’s new `parent` link. The completion listener redraws the finished tree once. Recording is off. An open [undo history](lessons/04.md) uses this same edit as one step. For rollback on failure use `atomic_edit(root)` inside the batch.

> **Try it**
>
> Run both writes outside the edit. Which lines disappear?
