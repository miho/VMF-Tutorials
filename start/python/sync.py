import sys
from pathlib import Path

from vmf_sync import SyncMapping

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "build/generated-src/vmf-main-python"))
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
    print("Before flush:", entry.label)
    result = session.flush()
    if not result.ok:
        raise ValueError(result.issues)
    print("Outline:", entry.label)

    entry.label = "Preface"
    reverse = session.flush()
    if not reverse.ok:
        raise ValueError(reverse.issues)
    print("Document:", heading.title)
