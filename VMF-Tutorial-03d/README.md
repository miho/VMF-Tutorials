# Tutorial 03d · Keep a reference index open

[All topics](../README.md#topics) · [Previous](../VMF-Tutorial-03c/README.md) · [Next](../start/java/lessons/03c.md)

**Preview** · Ada and Lin wrote **My Book** together. A review credits Ada with a quote that came from Lin. Can we correct the credit without changing who wrote the book?

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial03d/vmfmodel/Book.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial03d/Main.java)

`review.getQuotedAuthor()` tells us whom the review quotes. An index answers the reverse question. Which properties point to Ada right now? Open it once on the book. It tracks the book and its contained reviews, even though `Author` has no `getReviews()`.

```java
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
```

Each call to `show` asks the same index which properties point to that author.

```java
private static void show(VMFReferences.Index index, Author author) {
    var properties = index.findUsages(author).stream()
            .map(use -> use.getProperty().getName())
            .toList();
    System.out.println(author.getName() + ": " + properties);
}
```

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-03d`. On Windows, use `.\gradlew.bat run`.

```text
Ada: [authors, quotedAuthor]
Lin: [authors]
Quote credited to Lin
Ada: [authors]
Lin: [authors, quotedAuthor]
```

Only `quotedAuthor` moves. Both authors still have the book in `getBooks()`. A [one-time scan](../VMF-Tutorial-03c/README.md) finds the same links. The index listens for changes between queries until the `try` block closes it.

> **Try it**
>
> Replace `review.setQuotedAuthor(lin)` with `ada.getBooks().remove(book)`. The [opposite reference](../VMF-Tutorial-03b/README.md) removes Ada from the author list. Does the review still quote her?
