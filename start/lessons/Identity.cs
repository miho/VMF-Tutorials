using Radio;

static partial class Lessons
{
    public static void Identity()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
        var json = ModelSnapshot.Write(player);
        Console.WriteLine(json);
        var restored = ModelSnapshot.Read<Playlist>(json);
        var same = ReferenceEquals(restored.CurrentTrack, restored.Tracks[0]);
        Console.WriteLine($"Same track: {same}");
    }
}
