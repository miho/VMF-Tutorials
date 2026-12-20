using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04;

static partial class Lessons
{
    public static void Record()
    {
        var root = new Node { Name = "Draft" };
        var changes = root.VmfChanges;
        changes.Start();
        root.Name = "Published";
        changes.Stop();
        root.Name = "Revised";

        foreach (var change in changes.History)
            Console.WriteLine($"Recorded: {change.OldValue} -> {change.NewValue}");
        Console.WriteLine("Now: " + root.Name);
    }
}
