import { Node } from "../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04b/model.g.js";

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
