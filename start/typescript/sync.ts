import { SyncMapping } from "@mihosoft/vmf-sync";
import { Document, Entry, EntryProperties, Heading, HeadingProperties, Outline } from "../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial21/model.g.js";

const newHeading = (id: string) => Object.assign(new Heading(), { id });
const newEntry = (id: string) => Object.assign(new Entry(), { id });
const heading = newHeading("h1"), entry = newEntry("h1");
heading.title = entry.label = "Draft";
const doc = new Document(), outline = new Outline();
doc.headings.add(heading);
outline.entries.add(entry);

const mapping = new SyncMapping(
    { root: doc, items: doc.headings, key: HeadingProperties.id, create: newHeading },
    { root: outline, items: outline.entries, key: EntryProperties.id, create: newEntry },
);
mapping.field("title", HeadingProperties.title, EntryProperties.label);

const session = mapping.open("both", "reject");
try {
    heading.title = "Introduction";
    console.log("Before flush:", entry.label);
    const result = session.flush();
    if (!result.ok) throw new Error(result.issues[0].code);
    console.log("Outline:", entry.label);

    entry.label = "Preface";
    const reverse = session.flush();
    if (!reverse.ok) throw new Error(reverse.issues[0].code);
    console.log("Document:", heading.title);
} finally {
    session.close();
}
