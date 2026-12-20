using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Traverse()
    {
        var day = new Track { Title = "Daybreak" };
        var dusk = new Track { Title = "Dusk" };
        var player = new Playlist { Tracks = { day }, CurrentTrack = dusk };

        var modes = new[] {
            ModelTraversalStrategy.ContainmentTree, ModelTraversalStrategy.UniqueNode
        };
        foreach (var mode in modes)
        {
            var nodes = ModelSnapshot.Reflection.Traverse(player, mode);
            var titles = nodes.OfType<Track>().Select(t => t.Title).Order();
            Console.WriteLine($"{mode}: {string.Join(", ", titles)}");
        }
    }
}
