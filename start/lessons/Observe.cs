using Radio;

static partial class Lessons
{
    public static void Observe()
    {
        var dusk = new Track { Title = "Dusk" };
        var title = Track.Properties.Title;
        using (title.Observe(dusk, change =>
            Console.WriteLine($"{change.OldValue} -> {change.NewValue}")))
        {
            dusk.Title = "Afterglow";
        }
        dusk.Title = "Night";
    }
}
