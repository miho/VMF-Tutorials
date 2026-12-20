using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04b;

static partial class Lessons
{
    public static void Edit()
    {
        var root = new Node { Name = "Draft" };
        var child = new Node { Name = "Appendix" };

        var changes = root.VmfChanges;
        using var live = changes.AddLocalListener(c => Console.WriteLine("Changed: " + c.PropertyName));
        using var done = changes.AfterEdit(batch =>
        {
            if (batch.Failure != null) return;
            var names = batch.Changes.Select(c => c.PropertyName);
            Console.WriteLine($"Batch: [{string.Join(", ", names)}]");
            Console.WriteLine($"Refresh: {root.Name} (children: {root.Children.Count})");
        });
        using var history = UndoHistory.Open(root, 100);
        root.Edit(() =>
        {
            root.Name = "Published";
            root.Children.Add(child);
        });
        history.Undo();
        history.Redo();
    }
}
