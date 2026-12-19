package eu.mihosoft.vmf.tutorial03c;

import eu.mihosoft.vmf.runtime.core.VMFReferences;

public class Main {
    public static void main(String[] args) {
        Book book = Book.newBuilder().withTitle("My Book").build();
        Author ada = Author.newBuilder().withName("Ada").withBooks(book).build();

        for (var use : VMFReferences.findUsages(book, ada)) {
            Book owner = (Book) use.getOwner();
            System.out.printf("%s: %s[%d]%n", owner.getTitle(),
                    use.getProperty().getName(), use.getPosition().orElseThrow());
        }
    }
}
