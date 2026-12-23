package flow.vmfmodel;

import eu.mihosoft.vmf.core.Annotation;
import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.Id;
import eu.mihosoft.vmf.core.PortableJournal;
import eu.mihosoft.vmf.core.Length;
import eu.mihosoft.vmf.core.Pattern;

@PortableJournal
interface Diagram {
    @Id String getId();
    @Length(min = 1, max = 60) String getTitle();
    @Contains Step[] getSteps();
    @Contains Arrow[] getArrows();
}

interface Step {
    @Id String getId();

    @Annotation(key = "field", value = "Step name")
    @Length(min = 1, max = 40) String getName();

    @Annotation(key = "field", value = "Type")
    @Pattern("^(Start|Task|Decision|End)$") String getKind();

    @Annotation(key = "field", value = "Owner")
    @Length(max = 40) String getOwner();

    @Annotation(key = "field", value = "X") int getX();
    @Annotation(key = "field", value = "Y") int getY();
}

interface Arrow {
    @Id String getId();
    Step getFrom();
    Step getTo();
    // Missing sides use automatic routing, including diagrams saved by the first editor.
    String getFromPort();
    String getToPort();
    @Annotation(key = "field", value = "Label")
    @Length(max = 24) String getLabel();
}
