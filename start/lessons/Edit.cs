using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Edit()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk } };
        using var sub = player.VmfChanges.AfterEdit(batch =>
        {
            if (batch.Failure != null) return;
            Console.WriteLine($"{batch.Changes.Count} changes -> {player.CurrentTrack?.Title}");
        });
        player.Edit(() =>
        {
            dusk.Title = "Afterglow";
            player.CurrentTrack = dusk;
        });
    }
}
