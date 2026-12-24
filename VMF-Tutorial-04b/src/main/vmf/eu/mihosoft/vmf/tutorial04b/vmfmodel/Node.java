package eu.mihosoft.vmf.tutorial04b.vmfmodel;

import eu.mihosoft.vcollections.VMap;
import eu.mihosoft.vmf.core.Container;
import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.Keyed;
import eu.mihosoft.vmf.core.Length;
import eu.mihosoft.vmf.core.Refers;

import java.util.Set;

interface Node {

    String getName();

    @Length(min = 1) String getApprovedBy();

    @Contains(opposite = "parent")
    @Keyed(by = "name")
    Node[] getChildren();

    @Container(opposite = "children")
    Node getParent();

    // Lesson 04d also publishes page numbers, tags and a featured section.
    VMap<String, Integer> getPages();
    Set<String> getTags();

    @Refers(opposite = "featuredIn")
    Node getFeatured();

    @Refers(opposite = "featured")
    Node getFeaturedIn();

}