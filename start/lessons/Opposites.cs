using Eu.Mihosoft.Vmf.Tutorial03b;

static partial class Lessons
{
    public static void Opposites()
    {
        var book = new Book { Title = "My Book" };
        var ada = new Author { Name = "Ada", Books = { book } };
        var lin = new Author { Name = "Lin", Books = { book } };

        void Show() => Console.WriteLine(string.Join(", ", book.Authors.Select(a => a!.Name)));
        Show();
        lin.Books.Remove(book);
        Show();
    }
}
