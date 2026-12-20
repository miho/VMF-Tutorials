import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04b/model.g.js";

const root = Object.assign(new Node(), { name: "Draft" });

const changes = root.vmfChanges;
const done = changes.afterEdit(batch =>
    console.log(`Refresh: ${root.name} (${batch.changes.length} changes)`));
try {
    changes.edit(() => {
        root.name = "Published";
        changes.edit(() => {
            root.children.add(Object.assign(new Node(), { name: "Appendix" }));
        });
    });
} finally {
    done();
}
