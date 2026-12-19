using Radio;

static partial class Lessons
{
    public static void Move()
    {
        var dusk = new Track { Title = "Dusk" };
        var first = new Playlist { Tracks = { dusk } };
        var second = new Playlist();
        second.Tracks.Add(dusk);
        Console.WriteLine($"First list: {first.Tracks.Count}");
        Console.WriteLine($"New owner: {dusk.Playlist == second}");
    }
}
