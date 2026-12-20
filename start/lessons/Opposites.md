# Opposite references

[All topics](../../README.md#topics) · [Previous](Select.md) · [Next](References.md)

Ada and Lin wrote **My Book**. Add the book to each author’s list, then read the authors from the other end.

[Model definition](../../VMF-Tutorial-03b/src/main/vmf/eu/mihosoft/vmf/tutorial03b/vmfmodel/Book.java) · [Opposites.cs](Opposites.cs)

```csharp
var book = new Book { Title = "My Book" };
var ada = new Author { Name = "Ada", Books = { book } };
var lin = new Author { Name = "Lin", Books = { book } };

void Show() => Console.WriteLine(string.Join(", ", book.Authors.Select(a => a!.Name)));
Show();
lin.Books.Remove(book);
Show();
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 03r
```

```text
Ada, Lin
Ada
```

The two `@Refers` declarations name each other as opposites. Removing the book from Lin’s list also removes Lin from the book. Ada’s link stays intact.

> **Try it**
>
> Remove Lin from the book’s author list instead. Check Lin’s books.
