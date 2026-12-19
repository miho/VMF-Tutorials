using Radio;

static partial class Lessons
{
    public static void Json()
    {
        var dusk = new Track { Title = "Dusk" };
        var json = ModelSnapshot.WritePlain(dusk);
        Console.WriteLine(json);
        var restored = ModelSnapshot.ReadPlain<Track>(json);
        Console.WriteLine(restored.Title);
    }
}
