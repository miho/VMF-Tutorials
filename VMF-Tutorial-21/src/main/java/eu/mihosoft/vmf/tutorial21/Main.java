package eu.mihosoft.vmf.tutorial21;

import eu.mihosoft.vmf.sync.Deletion;
import eu.mihosoft.vmf.sync.Propagation;
import eu.mihosoft.vmf.sync.SyncMapping;

public class Main {
    public static void main(String[] args) {
        Heading heading = Heading.newBuilder().withId("h1").withTitle("Draft").build();
        Entry entry = Entry.newBuilder().withId("h1").withLabel("Draft").build();
        Document document = Document.newBuilder().withHeadings(heading).build();
        Outline outline = Outline.newBuilder().withEntries(entry).build();

        var mapping = new SyncMapping<Heading, Entry>(
                document, document.getHeadings(), Heading.Properties.id,
                id -> Heading.newBuilder().withId(id).build(),
                outline, outline.getEntries(), Entry.Properties.id,
                id -> Entry.newBuilder().withId(id).build());
        mapping.field("title", Heading.Properties.title, Entry.Properties.label);

        try (var session = mapping.open(Propagation.BOTH, Deletion.REJECT)) {
            heading.setTitle("Introduction");
            System.out.println("Before flush: " + entry.getLabel());
            var result = session.flush();
            if (!result.ok()) throw new IllegalStateException(result.issues().toString());
            System.out.println("Outline: " + entry.getLabel());

            entry.setLabel("Preface");
            var reverse = session.flush();
            if (!reverse.ok()) throw new IllegalStateException(reverse.issues().toString());
            System.out.println("Document: " + heading.getTitle());
        }
    }
}
