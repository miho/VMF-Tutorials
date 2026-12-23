# Batch edits and refresh once

[All topics](../../README.md#topics) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Clicking **Publish** renames the draft and adds an appendix. When the name changes, the appendix is still missing. When should the tree redraw?

[Move a step in the diagram editor](https://miho.github.io/VMF-Tutorials/editor/). The drag previews a position. Releasing it changes both coordinates inside one edit. The canvas, outline and inspector refresh together after the edit.

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [edit.ts](edit.ts)

```typescript
const root = Object.assign(new Node(), { name: "Draft" });
const child = Object.assign(new Node(), { name: "Appendix" });

const changes = root.vmfChanges;
const live = changes.addListener(c => console.log("Changed:", c.property), "local");
const done = changes.afterEdit(batch => {
    if (batch.failed) return;
    const names = batch.changes.map(c => c.property);
    console.log(`Batch: [${names.join(", ")}]`);
    console.log(`Refresh: ${root.name} (children: ${root.children.count})`);
});
const history = UndoHistory.open(root, 100);
try {
    changes.edit(() => {
        root.name = "Published";
        root.children.add(child);
    });
    history.undo();
    history.redo();
} finally {
    history.close();
    done();
    live();
}
```

The outermost `edit` groups both writes into one batch and one [undo step](lessons/04.md). Undo and Redo each open their own edit. The completion listener counts the children so it can also draw the empty draft after Undo.

After [TypeScript setup](README.md#run-the-player), run this from `start`.

```sh
npx tsc -p typescript
node build/js/typescript/edit.js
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

The local listener sees only writes to the root. The batch also includes the appendix's `parent` change on Publish and Redo. By the time TypeScript delivers the Undo notifications, the appendix has left the tree. Each action still refreshes the tree once.

An ordinary edit keeps applied writes if the body throws. A later undo is visible to listeners. Use `atomicEdit` on this tree to roll back a failed action before any notification. [Try a failing publish and compare undo with rollback](lessons/04d.md).

> **Try it**
>
> Remove the history and its Undo and Redo calls. Keep the edit and both listeners. How many times does Publish refresh the tree?
