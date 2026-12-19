using Radio;

static partial class Lessons
{
    public static void Copy()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk } };
        var draft = ModelSnapshot.Reflection.DeepCopy(player);
        dusk.Title = "Afterglow";
        Console.WriteLine($"Original: {dusk.Title}");
        Console.WriteLine($"Draft: {draft.Tracks[0]!.Title}");
    }
}
