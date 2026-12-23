import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04b/model.g.js";
import { atomicEdit, UndoHistory } from "@mihosoft/vmf-runtime";

const root = Object.assign(new Node(), { name: "Draft" });
const appendix = Object.assign(new Node(), { name: "Appendix" });
const changes = root.vmfChanges;
const done = changes.afterEdit(batch => console.log("Failed:", batch.failed));
const history = UndoHistory.open(root);
const failure = new Error("Missing approval");
function publish() {
    root.name = "Published";
    root.children.add(appendix);
    throw failure;
}

try {
    try {
        changes.edit(publish);
    } catch (error) {
        if (error !== failure) throw error;
        console.log(`${root.name} (children: ${root.children.count})`);
    }
    history.undo();
    console.log(`After undo: ${root.name} (children: ${root.children.count})`);

    try {
        changes.edit(() => atomicEdit(root, publish));
    } catch (error) {
        if (error !== failure) throw error;
        console.log(`After rollback: ${root.name} (children: ${root.children.count})`);
        console.log("Can redo:", history.canRedo);
    }
} finally {
    history.close();
    done();
}
