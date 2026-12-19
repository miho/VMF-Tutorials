using Radio;

static partial class Lessons
{
    public static void Select()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk } };
        player.CurrentTrack = dusk;
        player.Tracks[0]!.Title = "Afterglow";
        Console.WriteLine(player.CurrentTrack.Title);
        player.CurrentTrack = null;
        Console.WriteLine($"Tracks: {player.Tracks.Count}");
    }
}
