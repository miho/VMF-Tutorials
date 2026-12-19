using Radio;

static partial class Lessons
{
    public static void References()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
        using var index = ModelSnapshot.Reflection.IndexReferences(player);
        var use = index.FindUsages(dusk).Single();
        Console.WriteLine(use.Property.Name);
        player.CurrentTrack = null;
        Console.WriteLine($"Uses: {index.FindUsages(dusk).Count}");
    }
}
