using Radio;

static partial class Lessons
{
    public static void Record()
    {
        var dusk = new Track { Title = "Dusk" };
        var changes = dusk.VmfChanges;
        changes.Start();
        dusk.Title = "Afterglow";
        changes.Stop();
        dusk.Title = "Night";
        Console.WriteLine($"Recorded: {changes.History.Count}");
        Console.WriteLine($"Now: {dusk.Title}");
    }
}
