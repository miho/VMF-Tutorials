package lessons;

import eu.mihosoft.vmf.tutorial04b.Node;

public class Failure {
    public static void main(String[] args) {
        var root = Node.newBuilder().withName("Draft").build();
        var done = root.vmf().changes().afterEdit(batch ->
                System.out.println("Failed: " + batch.failure().isPresent()));
        try {
            root.vmf().edit(() -> {
                root.setName("Published");
                throw new IllegalStateException("Missing appendix");
            });
        } catch (IllegalStateException ex) {
            System.out.printf("%s (children: %d)%n", root.getName(), root.getChildren().size());
        } finally {
            done.unsubscribe();
        }
    }
}
