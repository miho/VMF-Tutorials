import { edit } from "@mihosoft/vmf-runtime";
import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04/model.g.js";

const root = Object.assign(new Node(), { name: "Draft" });
const child = Object.assign(new Node(), { name: "Appendix" });

const changes = root.vmfChanges;
changes.start();
try {
    edit(root, () => {
        root.name = "Published";
        root.children.add(child);
    });
} finally {
    changes.stop();
}
const [command] = changes.history;
command.undo();
console.log(`Undo: ${root.name} (children: ${root.children.count})`);
command.redo();
console.log(`Redo: ${root.name} (children: ${root.children.count})`);
