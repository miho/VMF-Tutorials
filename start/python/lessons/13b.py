import sys
from pathlib import Path

from vmf_sync import SyncMapping

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial21.model import Document, Entry, EntryProperties, Heading, HeadingProperties, Outline

heading = Heading(id="h1", title="Draft")
entry = Entry(id="h1", label="Draft")
doc = Document(headings=[heading])
outline = Outline(entries=[entry])

mapping = SyncMapping(
    doc, doc.headings, HeadingProperties.id, lambda key: Heading(id=key),
    outline, outline.entries, EntryProperties.id, lambda key: Entry(id=key),
)
mapping.field("title", HeadingProperties.title, EntryProperties.label)

with mapping.open("both", "reject") as session:
    heading.title = "Introduction"
    entry.label = "Preface"
    conflict = session.flush()
    if conflict.ok or conflict.writes != 0:
        raise AssertionError("Expected a conflict")
    print(f"Conflict: {heading.title} / {entry.label} ({conflict.writes} writes)")

    heading.title = "Draft"
    if not session.flush().ok:
        raise AssertionError("Retry failed")
    print("Retry:", heading.title)
