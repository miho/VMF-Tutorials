using Radio;

static partial class Lessons
{
    public static void Equality()
    {
        var a = new Track { Title = "Dusk" };
        var b = new Track { Title = "Dusk" };
        Console.WriteLine($"Same object: {ReferenceEquals(a, b)}");
        Console.WriteLine($"Same content: {a.ContentEquals(b)}");
    }
}
