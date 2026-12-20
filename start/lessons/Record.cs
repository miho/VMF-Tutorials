using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04;

static partial class Lessons
{
    public static void Record()
    {
        var root = new Node { Name = "Draft" };
        var saved = ChangeRecorder.Capture(root, () => root.Name = "Published");
        root.Name = "Revised";

        foreach (var change in saved.Changes)
            Console.WriteLine($"Recorded: {change.OldValue} -> {change.NewValue}");
        Console.WriteLine("Now: " + root.Name);
        Console.WriteLine("Can undo the saved rename: " + saved.CanUndo);
    }
}
