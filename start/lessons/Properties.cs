using Radio;

static partial class Lessons
{
    public static void Properties()
    {
        var dusk = new Track { Title = "Dusk" };
        var title = Track.Properties.Title;
        title.Set(dusk, title.Get(dusk) + " (live)");
        Console.WriteLine(dusk.Title);
    }
}
