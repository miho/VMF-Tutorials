package lessons;

import eu.mihosoft.vmf.tutorial04b.Node;

public class Nested {
    public static void main(String[] args) {
        var root = Node.newBuilder().withName("Draft").build();
        var done = root.vmf().changes().afterEdit(batch ->
                System.out.printf("Refresh: %s (%d changes)%n", root.getName(), batch.changes().size()));
        try {
            root.vmf().edit(() -> {
                root.setName("Published");
                root.vmf().edit(() -> root.getChildren().add(
                        Node.newBuilder().withName("Appendix").build()));
            });
        } finally {
            done.unsubscribe();
        }
    }
}
