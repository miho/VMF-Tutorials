# Tutorial 03c · Where is Ada referenced?

[Java lessons](../README.md#java-lessons) · [Previous](../VMF-Tutorial-03b/README.md) · [Next](../VMF-Tutorial-03d/README.md)

**Preview** · Ada wrote **My Book**. A review called **A fresh look** quotes her. `ada.getBooks()` tells us what she wrote. How can we also find the review?

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial03c/vmfmodel/Book.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial03c/Main.java)

Keep the [opposite references](../VMF-Tutorial-03b/README.md) between books and authors. Add `@Contains Review[] getReviews()` to `Book`. The review points to one author, and `Author` has no list of reviews.

```java
interface Review {
    String getHeadline();
    Author getQuotedAuthor();
}
```

`VMFReferences.findUsages(book, ada)` scans the book and its contained reviews for links to Ada. Each result identifies the object holding the link, the property and, for a list, the position.

```java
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
```

## Run the lesson

With JDK 21, run `./gradlew run` from this directory. On Windows, use `.\gradlew.bat run`.

```text
Ada wrote: My Book
My Book: authors[0]
A fresh look: quotedAuthor
```

`authors[0]` is the first slot in a list. `quotedAuthor` holds a single reference. For repeated lookups while editing, [keep an index open](../VMF-Tutorial-03d/README.md).

> **Try it**
>
> Comment out `book.getReviews().add(review)`. The review still quotes Ada. Why does the scan now find only `authors[0]`?
