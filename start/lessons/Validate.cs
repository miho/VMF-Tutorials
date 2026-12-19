using Radio;

static partial class Lessons
{
    public static void Validate()
    {
        var track = new Track { Title = "" };
        var issue = track.Validate().Single();
        Console.WriteLine($"{issue.ModelPath} {issue.ModelCode}");
        track.Title = "Dusk";
        Console.WriteLine($"Issues: {track.Validate().Count}");
    }
}
