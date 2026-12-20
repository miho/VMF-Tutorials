package eu.mihosoft.vmf.tutorial03d;

import eu.mihosoft.vmf.runtime.core.VMFReferences;

public class Main {
    public static void main(String[] args) {
        Book book = Book.newBuilder().withTitle("My Book").build();
        Author ada = Author.newBuilder().withName("Ada").withBooks(book).build();
        Author lin = Author.newBuilder().withName("Lin").withBooks(book).build();
        Review review = Review.newBuilder().withHeadline("A fresh look")
                .withQuotedAuthor(ada).build();
        book.getReviews().add(review);

        try (var index = VMFReferences.index(book)) {
            show(index, ada);
            show(index, lin);

            review.setQuotedAuthor(lin);
            System.out.println("Quote credited to " + review.getQuotedAuthor().getName());
            show(index, ada);
            show(index, lin);
        }
    }

    private static void show(VMFReferences.Index index, Author author) {
        var properties = index.findUsages(author).stream()
                .map(use -> use.getProperty().getName())
                .toList();
        System.out.println(author.getName() + ": " + properties);
    }
}
