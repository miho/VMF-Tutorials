using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04;

static partial class Lessons
{
    public static void History()
    {
        var root = new Node { Name = "Draft" };
        var child = new Node { Name = "Appendix" };

        var changes = root.VmfChanges;
        changes.Start();
        changes.StartTransaction();
        root.Name = "Published";
        root.Children.Add(child);
        var command = changes.PublishTransaction() ?? throw new InvalidOperationException();
        changes.Stop();

        if (!command.Undo()) throw new InvalidOperationException("Cannot undo");
        Console.WriteLine($"Undo: {root.Name} (children: {root.Children.Count})");
        if (!command.Redo()) throw new InvalidOperationException("Cannot redo");
        Console.WriteLine($"Redo: {root.Name} (children: {root.Children.Count})");
    }
}
