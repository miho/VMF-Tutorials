package eu.mihosoft.vmf.tutorial17.vmfmodel;

import eu.mihosoft.vmf.core.Id;
import eu.mihosoft.vmf.core.WireName;

@WireName("document")
interface Document {
    @Id
    String getId();
    String getTitle();
    String[] getTags();
}
