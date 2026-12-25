import { Node, installModelBindings } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial04b/model.g.js";
import { ModelValidationError, UndoHistory } from "@mihosoft/vmf-runtime";

installModelBindings({
    behaviors: { Node: () => ({ hasApproval: node => Boolean(node.approvedBy) }) }
});
const root = Object.assign(new Node(), { name: "Draft", approvedBy: "Ada" });
const appendix = Object.assign(new Node(), { name: "Appendix" });
const cover = new Node();
const changes = root.vmfChanges;
const title = changes.maintain("cover", () => {
    const page = root.cover;
    if (page && page.name === null) page.name = root.name;
});
const approval = changes.maintain("name", () => { root.approvedBy = ""; });
const done = changes.afterEdit(batch => console.log("Failed:", batch.failed));
const history = UndoHistory.open(root);
function publish() {
    root.name = "Published";
    if (root.hasApproval()) throw new Error("Stale approval");
    root.cover = cover;
    root.children.add(appendix);
    root.pages.put("Appendix", 12);
    root.tags.add("public");
    root.featured = appendix;
    root.requireValid();
}

try {
    try {
        changes.edit(publish);
    } catch (error) {
        if (!(error instanceof ModelValidationError)) throw error;
        console.log(`${root.name} (children: ${root.children.count})`);
        console.log("Cover title:", cover.name);
        console.log("Appendix found:", root.findChildrenByName("Appendix") !== null);
    }
    history.undo();
    console.log(`After undo: ${root.name} (children: ${root.children.count})`);

    try {
        changes.atomicEdit(publish);
    } catch (error) {
        if (!(error instanceof ModelValidationError)) throw error;
        console.log(`After rollback: ${root.name} (children: ${root.children.count})`);
        console.log("Appendix found:", root.findChildrenByName("Appendix") !== null);
        console.log(`Pages: ${root.pages.count}, tags: ${root.tags.count}, still featured: ${appendix.featuredIn !== null}`);
        console.log("Can redo:", history.canRedo);
        console.log("Cover restored:", root.cover === null && cover.name === null);
        console.log("Approval restored:", root.hasApproval());
    }
} finally {
    history.close();
    done();
    title();
    approval();
}
