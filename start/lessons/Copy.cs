using Radio;

static partial class Lessons
{
    public static void Copy()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var view = dusk.AsReadOnly();
        var copy = ModelSnapshot.Reflection.DeepCopy(dusk);
        Console.WriteLine($"Same content: {dusk.ContentEquals(copy)}");
        dusk.Title = "Afterglow";
        Console.WriteLine($"View: {view.Title}, copy: {copy.Title}");
    }
}
