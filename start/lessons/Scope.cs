using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Scope()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk } };
        using var sub = player.VmfChanges.AddListener(
            change => Console.WriteLine(change.PropertyName), ModelChangeScope.Recursive);
        dusk.Title = "Afterglow";
        player.CurrentTrack = dusk;
    }
}
