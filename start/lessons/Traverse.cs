using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Traverse()
    {
        var day = new Track { Title = "Daybreak" };
        var dusk = new Track { Title = "Dusk" };
        var player = new Playlist { Tracks = { day, dusk }, CurrentTrack = dusk };
        var tree = ModelSnapshot.Reflection.Traverse(player, ModelTraversalStrategy.ContainmentTree);
        foreach (var track in tree.OfType<Track>())
            Console.WriteLine(track.Title);
    }
}
