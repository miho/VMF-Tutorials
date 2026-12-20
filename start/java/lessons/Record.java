package lessons;

import eu.mihosoft.vmf.tutorial04.Node;

public class Record {
    public static void main(String[] args) {
        var root = Node.newBuilder().withName("Draft").build();
        var changes = root.vmf().changes();
        changes.start();
        root.setName("Published");
        changes.stop();
        root.setName("Revised");

        for (var change : changes.all()) {
            var values = change.propertyChange().orElseThrow();
            System.out.printf("Recorded: %s -> %s%n", values.oldValue(), values.newValue());
        }
        System.out.println("Now: " + root.getName());
    }
}
