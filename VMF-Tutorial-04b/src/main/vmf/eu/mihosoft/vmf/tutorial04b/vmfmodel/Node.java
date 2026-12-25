package eu.mihosoft.vmf.tutorial04b.vmfmodel;

import eu.mihosoft.vcollections.VMap;
import eu.mihosoft.vmf.core.Container;
import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.DelegateTo;
import eu.mihosoft.vmf.core.Keyed;
import eu.mihosoft.vmf.core.Length;
import eu.mihosoft.vmf.core.Refers;

import java.util.Set;

interface Node {

    String getName();

    @Length(min = 1) String getApprovedBy();

    @DelegateTo(className = "eu.mihosoft.vmf.tutorial04b.Approval", query = true)
    boolean hasApproval();

    @Contains(opposite = "parent")
    @Keyed(by = "name")
    Node[] getChildren();

    @Container(opposite = "children")
    Node getParent();

    // Lesson 04d adds a single cover beside the list of sections.
    @Contains
    Node getCover();

    VMap<String, Integer> getPages();
    Set<String> getTags();

    @Refers(opposite = "featuredIn")
    Node getFeatured();

    @Refers(opposite = "featured")
    Node getFeaturedIn();

}