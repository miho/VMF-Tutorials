package lessons;

import eu.mihosoft.vmf.runtime.core.ModelValidationException;
import eu.mihosoft.vmf.runtime.core.UndoHistory;
import eu.mihosoft.vmf.tutorial04b.Node;

public class Failure {
    public static void main(String[] args) {
        var root = Node.newBuilder().withName("Draft").withApprovedBy("Ada").build();
        var appendix = Node.newBuilder().withName("Appendix").build();
        var cover = Node.newInstance();
        var title = root.vmf().changes().maintain("cover", change -> {
            var page = root.getCover();
            if (page != null && page.getName() == null) page.setName(root.getName());
        });
        var approval = root.vmf().changes().maintain("name", change -> root.setApprovedBy(""));
        Runnable publish = () -> {
            root.setName("Published");
            if (root.hasApproval()) throw new IllegalStateException("Stale approval");
            root.setCover(cover);
            root.getChildren().add(appendix);
            root.getPages().put("Appendix", 12);
            root.getTags().add("public");
            root.setFeatured(appendix);
            root.vmf().content().requireValid();
        };
        var done = root.vmf().changes().afterEdit(batch ->
                System.out.println("Failed: " + batch.failure().isPresent()));
        try (var history = UndoHistory.open(root)) {
            try {
                root.vmf().edit(publish);
            } catch (ModelValidationException ex) {
                if (ex.getReport().isValid()) throw ex;
                System.out.printf("%s (children: %d)%n", root.getName(), root.getChildren().size());
                System.out.println("Cover title: " + cover.getName());
                System.out.println("Appendix found: " + root.findChildrenByName("Appendix").isPresent());
            }
            history.undo();
            System.out.printf("After undo: %s (children: %d)%n", root.getName(), root.getChildren().size());

            try {
                root.vmf().atomicEdit(publish);
            } catch (ModelValidationException ex) {
                if (ex.getReport().isValid()) throw ex;
                System.out.printf("After rollback: %s (children: %d)%n", root.getName(), root.getChildren().size());
                System.out.println("Appendix found: " + root.findChildrenByName("Appendix").isPresent());
                System.out.printf("Pages: %d, tags: %d, still featured: %b%n",
                        root.getPages().size(), root.getTags().size(), appendix.getFeaturedIn() != null);
                System.out.println("Can redo: " + history.canRedo());
                System.out.println("Cover restored: " + (root.getCover() == null && cover.getName() == null));
                System.out.println("Approval restored: " + root.hasApproval());
            }
        } finally {
            done.unsubscribe();
            title.unsubscribe();
            approval.unsubscribe();
        }
    }
}
