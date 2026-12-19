using Radio;

static partial class Lessons
{
    public static void View()
    {
        var dusk = new Track { Title = "Dusk" };
        var view = dusk.AsReadOnly();
        Console.WriteLine(view.Title);
        dusk.Title = "Afterglow";
        Console.WriteLine(view.Title);
    }
}
