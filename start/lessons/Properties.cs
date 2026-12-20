using Radio;

static partial class Lessons
{
    public static void Properties()
    {
        var title = Track.Properties.Title;
        var day = new Track { Title = "  Daybreak" };
        var dusk = new Track { Title = "Dusk  " };
        foreach (var track in new[] { day, dusk })
        {
            title.Set(track, title.Get(track)!.Trim());
            Console.WriteLine($"[{track.Title}]");
        }
    }
}
