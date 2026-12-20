using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Scope()
    {
        var dusk = new Track { Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk } };
        var changes = player.VmfChanges;
        using var local = changes.AddListener(
            c => Console.WriteLine("Local: " + c.PropertyName), ModelChangeScope.Local);
        using var tree = changes.AddListener(
            c => Console.WriteLine("Tree: " + c.PropertyName), ModelChangeScope.Recursive);
        dusk.Title = "Afterglow";
        player.CurrentTrack = dusk;
    }
}
