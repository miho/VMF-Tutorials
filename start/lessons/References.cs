using Radio;

static partial class Lessons
{
    public static void References()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
        foreach (var use in ModelSnapshot.Reflection.FindUsages(player, dusk))
            Console.WriteLine(use.Property.Name);
    }
}
