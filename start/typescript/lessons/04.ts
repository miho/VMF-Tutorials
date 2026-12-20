import { UndoHistory } from "@mihosoft/vmf-runtime";
import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04/model.g.js";

const root = Object.assign(new Node(), { name: "Draft" });
const child = Object.assign(new Node(), { name: "Appendix" });

const history = UndoHistory.open(root, 100);
try {
    root.vmfChanges.edit(() => {
        root.name = "Published";
        root.children.add(child);
    });

    history.undo();
    console.log(`Undo: ${root.name} (children: ${root.children.count})`);
    history.redo();
    console.log(`Redo: ${root.name} (children: ${root.children.count})`);
    console.log("Same child instance:", root.children.at(0) === child);

    history.undo();
    root.name = "Revised";
    console.log("Redo available after a new edit:", history.canRedo);
} finally {
    history.close();
}
