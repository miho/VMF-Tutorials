package eu.mihosoft.vmf.tutorial03c.vmfmodel;

import eu.mihosoft.vmf.core.Refers;

interface Book {
    String getTitle();

    @Refers(opposite = "books")
    Author[] getAuthors();
}

interface Author {
    String getName();

    @Refers(opposite = "authors")
    Book[] getBooks();
}
