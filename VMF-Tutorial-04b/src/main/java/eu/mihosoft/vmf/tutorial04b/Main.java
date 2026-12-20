package eu.mihosoft.vmf.tutorial04b;

import eu.mihosoft.vmf.runtime.core.UndoHistory;

public class Main {
    public static void main(String[] args) {
        Node root = Node.newBuilder().withName("Draft").build();
        Node child = Node.newBuilder().withName("Appendix").build();
        var changes = root.vmf().changes();

        var live = changes.addLocalListener(change ->
                System.out.println("Changed: " + change.propertyName()));
        var done = changes.afterEdit(batch -> {
            if (batch.failure().isPresent()) return;
            var names = batch.changes().stream().map(c -> c.propertyName()).toList();
            System.out.println("Batch: " + names);
            System.out.printf("Refresh: %s (children: %d)%n",
                    root.getName(), root.getChildren().size());
        });
        try (var history = UndoHistory.open(root, 100)) {
            root.vmf().edit(() -> {
                root.setName("Published");
                root.getChildren().add(child);
            });
            history.undo();
            history.redo();
        } finally {
            done.unsubscribe();
            live.unsubscribe();
        }
    }
}
