package lessons;

import eu.mihosoft.vmf.runtime.core.ChangeRecorder;
import eu.mihosoft.vmf.tutorial04.Node;

public class Record {
    public static void main(String[] args) {
        var root = Node.newBuilder().withName("Draft").build();
        var saved = ChangeRecorder.capture(root, () -> root.setName("Published"));
        root.setName("Revised");

        for (var change : saved.changes()) {
            var values = change.propertyChange().orElseThrow();
            System.out.printf("Recorded: %s -> %s%n", values.oldValue(), values.newValue());
        }
        System.out.println("Now: " + root.getName());
        System.out.println("Can undo the saved rename: " + saved.isUndoable());
    }
}
