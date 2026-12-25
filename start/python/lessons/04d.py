import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from types import SimpleNamespace
from eu.mihosoft.vmf.tutorial04b.model import Node, install_model_bindings
from vmf_runtime import ModelValidationError, UndoHistory

install_model_bindings({
    "behaviors": {"Node": lambda: SimpleNamespace(has_approval=lambda node: bool(node.approved_by))}
})
root = Node(name="Draft", approved_by="Ada")
appendix = Node(name="Appendix")
cover = Node()
changes = root.vmf_changes


def title_cover(change):
    page = change.new_value
    if page is not None and page.name is None:
        page.name = root.name


def clear_approval(change):
    root.approved_by = ""


title = changes.maintain("cover", title_cover)
approval = changes.maintain("name", clear_approval)
done = changes.after_edit(lambda batch: print("Failed:", batch.failed))


def publish():
    root.name = "Published"
    if root.has_approval():
        raise RuntimeError("Stale approval")
    root.cover = cover
    root.children.add(appendix)
    root.pages.put("Appendix", 12)
    root.tags.add("public")
    root.featured = appendix
    root.require_valid()


try:
    with UndoHistory.open(root) as history:
        try:
            with changes.edit():
                publish()
        except ModelValidationError as error:
            assert error.issues
            print(f"{root.name} (children: {len(root.children)})")
            print("Cover title:", cover.name)
            print("Appendix found:", root.find_children_by_name("Appendix") is not None)
        history.undo()
        print(f"After undo: {root.name} (children: {len(root.children)})")

        try:
            with changes.atomic_edit():
                publish()
        except ModelValidationError as error:
            assert error.issues
            print(f"After rollback: {root.name} (children: {len(root.children)})")
            print("Appendix found:", root.find_children_by_name("Appendix") is not None)
            print(f"Pages: {len(root.pages)}, tags: {len(root.tags)}, still featured: {appendix.featured_in is not None}")
            print("Can redo:", history.can_redo)
            print("Cover restored:", root.cover is None and cover.name is None)
            print("Approval restored:", root.has_approval())
finally:
    done()
    title()
    approval()
