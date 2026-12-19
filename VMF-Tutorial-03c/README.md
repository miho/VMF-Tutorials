# Tutorial 03c · Where is Ada listed?

[Java lessons](../README.md#java-lessons) · [Previous](../VMF-Tutorial-03b/README.md) · [Next](../VMF-Tutorial-03d/README.md)

**Preview** · The book from [Tutorial 03b](../VMF-Tutorial-03b/README.md) lists its authors. An editor wants to jump straight to Ada’s entry. Which object, property and list position should it open?

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial03c/vmfmodel/Book.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial03c/Main.java)

```java
Book book = Book.newBuilder().withTitle("My Book").build();
Author ada = Author.newBuilder().withName("Ada").withBooks(book).build();

for (var use : VMFReferences.findUsages(book, ada)) {
    Book owner = (Book) use.getOwner();
    System.out.printf("%s: %s[%d]%n", owner.getTitle(),
            use.getProperty().getName(), use.getPosition().orElseThrow());
}
```

`VMFReferences.findUsages(book, ada)` searches the book and its contained objects for references to Ada. Here it finds one entry in `authors`. List positions start at zero.

The result describes the links at the time of the call. If the editor stays open during changes, try [a live index](../VMF-Tutorial-03d/README.md).

## Run the lesson

With JDK 21, run `./gradlew run` from this directory. On Windows, use `.\gradlew.bat run`.

```text
My Book: authors[0]
```

> **Try it**
>
> Add Lin to the book before Ada. Look up Ada again. Which part of the output changes?
