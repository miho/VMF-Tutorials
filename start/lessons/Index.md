# Keep a reference index open

[All topics](../../README.md#topics) · [Previous](References.md) · [Next](Record.md)

**Preview** · Ada and Lin wrote **My Book**. A review credits Ada with a quote from Lin. Which links to Ada should remain after we correct the credit?

`review.QuotedAuthor` gives us the author. `index.FindUsages(ada)` finds the properties that point to Ada in the book and its reviews.

[Model definition](../../VMF-Tutorial-03d/src/main/vmf/eu/mihosoft/vmf/tutorial03d/vmfmodel/Book.java) · [Index.cs](Index.cs)

```csharp
using var index = ModelSnapshot.Reflection.IndexReferences(book);
void Show(Author author)
{
    var names = index.FindUsages(author).Select(use => use.Property.Name);
    Console.WriteLine($"{author.Name}: [{string.Join(", ", names)}]");
}
Show(ada);
Show(lin);
review.QuotedAuthor = lin;
Console.WriteLine("Quote credited to " + review.QuotedAuthor.Name);
Show(ada);
Show(lin);
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 08b
```

```text
Ada: [authors, quotedAuthor]
Lin: [authors]
Quote credited to Lin
Ada: [authors]
Lin: [authors, quotedAuthor]
```

The same index follows the edit. Only `quotedAuthor` moves. Both `authors` links remain. `using` disposes the index at the end of the scope.

> **Try it**
>
> Remove Ada from the book instead of changing the quote. Which usage remains? For a single check, [scan once](References.md).
