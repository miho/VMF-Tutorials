# Tutorial 03d · Keep a reference index open

[Java lessons](../README.md#java-lessons) · [Previous](../VMF-Tutorial-03c/README.md) · [Next](../VMF-Tutorial-04/README.md)

**Preview** · Ada and Lin share a book. Lin removes it from her own list. Can the editor tell that the book no longer lists Lin without building a fresh index?

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial03d/vmfmodel/Book.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial03d/Main.java)

```java
Book book = Book.newBuilder().withTitle("My Book").build();
Author ada = Author.newBuilder().withName("Ada").withBooks(book).build();
Author lin = Author.newBuilder().withName("Lin").withBooks(book).build();

try (var index = VMFReferences.index(book)) {
    System.out.println("Before: " + index.findUsages(lin).size());
    lin.getBooks().remove(book);
    System.out.println("After: " + index.findUsages(lin).size());
    System.out.println("Ada: " + index.findUsages(ada).size());
}
```

The index watches the book. Removing it through `lin.getBooks()` also changes `book.getAuthors()` because the two properties are [opposites](../VMF-Tutorial-03b/README.md). Ask the same index again and Lin’s entry has gone. Ada’s is still there.

The `try` block closes the index and releases its listeners. For one lookup, use [a scan](../VMF-Tutorial-03c/README.md).

## Run the lesson

With JDK 21, run `./gradlew run` from this directory. On Windows, use `.\gradlew.bat run`.

```text
Before: 1
After: 0
Ada: 1
```

> **Try it**
>
> Add Lin back with `book.getAuthors().add(lin)` before the index closes. Call `index.findUsages(lin)` again. How many entries do you get?
