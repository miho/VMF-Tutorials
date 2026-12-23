package eu.mihosoft.vmf.tutorial17.vmfmodel;

import eu.mihosoft.vmf.core.Id;
import eu.mihosoft.vmf.core.PortableJournal;
import eu.mihosoft.vmf.core.WireName;

@WireName("document")
@PortableJournal
interface Document {
    @Id
    String getId();
    String getTitle();
    String[] getTags();
}
