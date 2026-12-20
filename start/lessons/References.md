# Where is Ada referenced?

[All topics](../../README.md#topics) · [Previous](Opposites.md) · [Next](Index.md)

**Preview** · Ada wrote **My Book**. A review called **A fresh look** quotes her. Ada has a list of books but no list of reviews. How do we find both links?

[Model definition](../../VMF-Tutorial-03c/src/main/vmf/eu/mihosoft/vmf/tutorial03c/vmfmodel/Book.java) · [References.cs](References.cs)

```csharp
var ada = new Author { Name = "Ada" };
var review = new Review { Headline = "A fresh look", QuotedAuthor = ada };
var book = new Book { Title = "My Book", Authors = { ada }, Reviews = { review } };

Console.WriteLine("Ada wrote: " + ada.Books.Single()!.Title);
foreach (var use in ModelSnapshot.Reflection.FindUsages(book, ada))
{
    var owner = use.Owner is Review r ? r.Headline : book.Title;
    var slot = use.Position is int i ? $"[{i}]" : "";
    Console.WriteLine($"{owner}: {use.Property.Name}{slot}");
}
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 08
```

```text
Ada wrote: My Book
My Book: authors[0]
A fresh look: quotedAuthor
```

The scan finds references in the book and its contained reviews without installing a listener. `authors[0]` identifies a list slot. `quotedAuthor` is a single reference. For repeated lookups, [keep an index open](Index.md).

> **Try it**
>
> Leave the review out of the book. It still quotes Ada. Why does the scan now find only `authors[0]`?
