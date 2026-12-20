import { Node } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04/model.g.js";

const root = Object.assign(new Node(), { name: "Draft" });
const changes = root.vmfChanges;
changes.start();
root.name = "Published";
changes.stop();
root.name = "Revised";

for (const command of changes.history) {
    for (const change of command.changes) {
        console.log("Recorded:", change.oldValue, "->", change.newValue);
    }
}
console.log("Now:", root.name);
