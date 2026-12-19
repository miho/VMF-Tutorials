package eu.mihosoft.vmf.tutorial03d;

import eu.mihosoft.vmf.runtime.core.VMFReferences;

public class Main {
    public static void main(String[] args) {
        Book book = Book.newBuilder().withTitle("My Book").build();
        Author ada = Author.newBuilder().withName("Ada").withBooks(book).build();
        Author lin = Author.newBuilder().withName("Lin").withBooks(book).build();

        try (var index = VMFReferences.index(book)) {
            System.out.println("Before: " + index.findUsages(lin).size());
            lin.getBooks().remove(book);
            System.out.println("After: " + index.findUsages(lin).size());
            System.out.println("Ada: " + index.findUsages(ada).size());
        }
    }
}
