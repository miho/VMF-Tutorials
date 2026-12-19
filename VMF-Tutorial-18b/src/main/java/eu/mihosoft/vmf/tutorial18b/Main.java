package eu.mihosoft.vmf.tutorial18b;

import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Station station = Station.newBuilder().withParts(Map.of("bolt", 4)).build();
        var parts = station.getParts();
        var display = station.asReadOnly().getParts();

        parts.put("bolt", parts.get("bolt") + 2);
        parts.put("nut", 4);
        System.out.println("Kinds: " + display.size());
        System.out.println("Bolts: " + display.get("bolt"));
        parts.remove("bolt");
        System.out.println("Still listed: " + display.containsKey("bolt"));
    }
}
