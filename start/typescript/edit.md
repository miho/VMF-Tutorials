# Batch edits and refresh once

[All topics](../../README.md#topics) · [Previous](lessons/04.md) · [Next](lessons/04c.md)

**Preview** · Clicking **Publish** renames the draft and adds an appendix. When the name changes, the appendix is still missing. When should the tree redraw?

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
    console.log(`Refresh: ${root.name} (${root.children.at(0)!.name})`);
});
try {
    changes.edit(() => {
        root.name = "Published";
        root.children.add(child);
    });
} finally {
    done();
    live();
}
```

After [TypeScript setup](README.md#run-the-player), run this from `start`.

```sh
npx tsc -p typescript
node build/js/typescript/edit.js
```

```text
Changed: name
Changed: children
Batch: [name, children, parent]
Refresh: Published (Appendix)
```

The local listener sees each write to the root. The batch also includes the child’s new `parent` link. The completion listener redraws the finished tree once. Recording is off. An open [undo history](lessons/04.md) uses this same edit as one step. For rollback on failure use `atomicEdit(root, body)` inside the batch.

> **Try it**
>
> Run both writes outside the edit. Which lines disappear?
