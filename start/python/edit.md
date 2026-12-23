# Batch edits and refresh once

[All topics](../../README.md#topics) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Clicking **Publish** renames the draft and adds an appendix. When the name changes, the appendix is still missing. When should the tree redraw?

[Move a step in the diagram editor](https://miho.github.io/VMF-Tutorials/editor/). The drag previews a position. Releasing it changes both coordinates inside one edit. The canvas, outline and inspector refresh together after the edit.

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [edit.py](edit.py)

```python
root = Node(name="Draft")
child = Node(name="Appendix")


def refresh(batch):
    if batch.failed:
        return
    names = [c.property for c in batch.changes]
    print(f"Batch: [{', '.join(names)}]")
    print(f"Refresh: {root.name} (children: {len(root.children)})")


changes = root.vmf_changes
live = changes.add_listener(lambda c: print("Changed:", c.property), "local")
done = changes.after_edit(refresh)
try:
    with UndoHistory.open(root, 100) as history:
        with changes.edit():
            root.name = "Published"
            root.children.add(child)
        history.undo()
        history.redo()
finally:
    done()
    live()
```

The outermost `edit` groups both writes into one batch and one [undo step](lessons/04.md). Undo and Redo each open their own edit. The completion listener counts the children so it can also draw the empty draft after Undo.

After [Python setup](README.md#run-the-player), run this from `start`. On Windows replace `.venv/bin/python` with `.\.venv\Scripts\python.exe`.

```sh
.venv/bin/python python/edit.py
```

```text
Changed: name
Changed: children
Batch: [name, children, parent]
Refresh: Published (children: 1)
Changed: children
Changed: name
Batch: [children, name]
Refresh: Draft (children: 0)
Changed: name
Changed: children
Batch: [name, children, parent]
Refresh: Published (children: 1)
```

The local listener sees only writes to the root. The batch also includes the appendix's `parent` change on Publish and Redo. By the time Python delivers the Undo notifications, the appendix has left the tree. Each action still refreshes the tree once.

An ordinary edit keeps applied writes if the body throws. A later undo is visible to listeners. Use `atomic_edit` on this tree to roll back a failed action before any notification. [Try a failing publish and compare undo with rollback](lessons/04d.md).

> **Try it**
>
> Remove the history and its Undo and Redo calls. Keep the edit and both listeners. How many times does Publish refresh the tree?
