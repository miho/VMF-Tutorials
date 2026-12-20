using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04;

static partial class Lessons
{
    public static void History()
    {
        var root = new Node { Name = "Draft" };
        var child = new Node { Name = "Appendix" };

        using var history = UndoHistory.Open(root, 100);
        root.Edit(() =>
        {
            root.Name = "Published";
            root.Children.Add(child);
        });

        history.Undo();
        Console.WriteLine($"Undo: {root.Name} (children: {root.Children.Count})");
        history.Redo();
        Console.WriteLine($"Redo: {root.Name} (children: {root.Children.Count})");
        Console.WriteLine($"Same child instance: {ReferenceEquals(root.Children[0], child)}");

        history.Undo();
        root.Name = "Revised";
        Console.WriteLine($"Redo available after a new edit: {history.CanRedo}");
    }
}
