using Eu.Mihosoft.Vmf.Tutorial03c;

static partial class Lessons
{
    public static void References()
    {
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
    }
}
