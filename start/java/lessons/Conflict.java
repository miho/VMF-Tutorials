package lessons;

import eu.mihosoft.vmf.sync.Deletion;
import eu.mihosoft.vmf.sync.Propagation;
import eu.mihosoft.vmf.sync.SyncMapping;
import eu.mihosoft.vmf.tutorial21.Document;
import eu.mihosoft.vmf.tutorial21.Entry;
import eu.mihosoft.vmf.tutorial21.Heading;
import eu.mihosoft.vmf.tutorial21.Outline;

public class Conflict {
    public static void main(String[] args) {
        var heading = Heading.newBuilder().withId("h1").withTitle("Draft").build();
        var entry = Entry.newBuilder().withId("h1").withLabel("Draft").build();
        var doc = Document.newBuilder().withHeadings(heading).build();
        var outline = Outline.newBuilder().withEntries(entry).build();

        var mapping = new SyncMapping<Heading, Entry>(
                doc, doc.getHeadings(), Heading.Properties.id,
                id -> Heading.newBuilder().withId(id).build(),
                outline, outline.getEntries(), Entry.Properties.id,
                id -> Entry.newBuilder().withId(id).build());
        mapping.field("title", Heading.Properties.title, Entry.Properties.label);

        try (var session = mapping.open(Propagation.BOTH, Deletion.REJECT)) {
            heading.setTitle("Introduction");
            entry.setLabel("Preface");
            var conflict = session.flush();
            if (conflict.ok() || conflict.writes() != 0) throw new AssertionError("Expected a conflict");
            System.out.printf("Conflict: %s / %s (%d writes)%n",
                    heading.getTitle(), entry.getLabel(), conflict.writes());

            heading.setTitle("Draft");
            if (!session.flush().ok()) throw new AssertionError("Retry failed");
            System.out.println("Retry: " + heading.getTitle());
        }
    }
}
