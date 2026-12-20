import { ChangeRecorder } from "@mihosoft/vmf-runtime";
import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04/model.g.js";

const root = Object.assign(new Node(), { name: "Draft" });
const saved = ChangeRecorder.capture(root, () => { root.name = "Published"; });
root.name = "Revised";

for (const change of saved.changes) {
    console.log("Recorded:", change.oldValue, "->", change.newValue);
}
console.log("Now:", root.name);
console.log("Can undo the saved rename:", saved.canUndo);
