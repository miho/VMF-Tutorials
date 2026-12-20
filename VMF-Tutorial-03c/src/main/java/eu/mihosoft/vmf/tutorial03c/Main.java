package eu.mihosoft.vmf.tutorial03c;

import eu.mihosoft.vmf.runtime.core.VMFReferences;

public class Main {
    public static void main(String[] args) {
        Book book = Book.newBuilder().withTitle("My Book").build();
        Author ada = Author.newBuilder().withName("Ada").withBooks(book).build();
        Review review = Review.newBuilder().withHeadline("A fresh look")
                .withQuotedAuthor(ada).build();
        book.getReviews().add(review);

        System.out.println("Ada wrote: " + ada.getBooks().get(0).getTitle());
        for (var use : VMFReferences.findUsages(book, ada)) {
            String owner = use.getOwner() instanceof Review r
                    ? r.getHeadline() : book.getTitle();
            var position = use.getPosition();
            String slot = position.isPresent() ? "[" + position.getAsInt() + "]" : "";
            System.out.println(owner + ": " + use.getProperty().getName() + slot);
        }
    }
}
