import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04b/model.g.js";

const root = Object.assign(new Node(), { name: "Draft" });

const changes = root.vmfChanges;
const done = changes.afterEdit(batch => console.log("Failed:", batch.failed));
try {
    changes.edit(() => {
        root.name = "Published";
        throw new Error("Missing appendix");
    });
} catch (error) {
    if (!(error instanceof Error) || error.message !== "Missing appendix") throw error;
    console.log(`${root.name} (children: ${root.children.count})`);
} finally {
    done();
}
