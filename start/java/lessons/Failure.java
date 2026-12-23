package lessons;

import eu.mihosoft.vmf.runtime.core.UndoHistory;
import eu.mihosoft.vmf.tutorial04b.Node;

public class Failure {
    public static void main(String[] args) {
        var root = Node.newBuilder().withName("Draft").build();
        var appendix = Node.newBuilder().withName("Appendix").build();
        var done = root.vmf().changes().afterEdit(batch ->
                System.out.println("Failed: " + batch.failure().isPresent()));
        try (var history = UndoHistory.open(root)) {
            try {
                root.vmf().edit(() -> {
                    root.setName("Published");
                    root.getChildren().add(appendix);
                    throw new IllegalStateException("Missing approval");
                });
            } catch (IllegalStateException ex) {
                if (!"Missing approval".equals(ex.getMessage())) throw ex;
                System.out.printf("%s (children: %d)%n", root.getName(), root.getChildren().size());
            }
            history.undo();
            System.out.printf("After undo: %s (children: %d)%n", root.getName(), root.getChildren().size());
        } finally {
            done.unsubscribe();
        }
    }
}
