using Radio;

static partial class Lessons
{
    public static void Move()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var first = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
        var second = new Playlist();
        second.Tracks.Add(dusk);

        Console.WriteLine($"First list: {first.Tracks.Count}");
        Console.WriteLine($"New owner: {ReferenceEquals(dusk.Playlist, second)}");
        Console.WriteLine($"Still selected: {ReferenceEquals(first.CurrentTrack, dusk)}");
        first.CurrentTrack = null;
    }
}
