using Eu.Mihosoft.Vmf.Tutorial03d;

static partial class Lessons
{
    public static void Index()
    {
        var ada = new Author { Name = "Ada" };
        var lin = new Author { Name = "Lin" };
        var review = new Review { Headline = "A fresh look", QuotedAuthor = ada };
        var book = new Book { Title = "My Book", Authors = { ada, lin }, Reviews = { review } };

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
    }
}
