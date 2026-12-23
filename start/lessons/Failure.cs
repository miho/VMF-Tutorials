using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04b;

static partial class Lessons
{
    public static void Failure()
    {
        var root = new Node { Name = "Draft" };
        var appendix = new Node { Name = "Appendix" };
        using var done = root.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"Failed: {batch.Failure != null}"));
        using var history = UndoHistory.Open(root);
        try
        {
            root.Edit(() =>
            {
                root.Name = "Published";
                root.Children.Add(appendix);
                throw new InvalidOperationException("Missing approval");
            });
        }
        catch (InvalidOperationException ex) when (ex.Message == "Missing approval")
        {
            Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
        }
        history.Undo();
        Console.WriteLine($"After undo: {root.Name} (children: {root.Children.Count})");
    }
}
