package eu.mihosoft.vmf.tutorial04;

import eu.mihosoft.vmf.runtime.core.UndoHistory;

public class Main {
    public static void main(String[] args) {
        Node root = Node.newBuilder().withName("Draft").build();
        Node child = Node.newBuilder().withName("Appendix").build();
        try (var history = UndoHistory.open(root, 100)) {
            root.vmf().edit(() -> {
                root.setName("Published");
                root.getChildren().add(child);
            });
            printState("After the edit", root);

            history.undo();
            printState("After undo", root);
            history.redo();
            printState("After redo", root);
            System.out.println("Same child instance: " + (root.getChildren().get(0) == child));

            history.undo();
            root.setName("Revised");
            System.out.println("Redo available after a new edit: " + history.canRedo());
        }
    }

    private static void printState(String stage, Node root) {
        System.out.printf("%s: %s (children: %d)%n", stage, root.getName(), root.getChildren().size());
    }
}
