package eu.mihosoft.vmf.tutorial21.vmfmodel;

import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.Id;

interface Document {
    @Contains
    Heading[] getHeadings();
}

interface Heading {
    @Id String getId();
    String getTitle();
}

interface Outline {
    @Contains
    Entry[] getEntries();
}

interface Entry {
    @Id String getId();
    String getLabel();
}
