using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04b;

static partial class Lessons
{
    public static void Failure()
    {
        var root = new Node { Name = "Draft" };
        var appendix = new Node { Name = "Appendix" };
        var failure = new InvalidOperationException("Missing approval");
        void Publish()
        {
            root.Name = "Published";
            root.Children.Add(appendix);
            root.Pages.Put("Appendix", 12);
            root.Tags.Add("public");
            root.Featured = appendix;
            throw failure;
        }
        using var done = root.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"Failed: {batch.Failure != null}"));
        using var history = UndoHistory.Open(root);
        try
        {
            root.Edit(Publish);
        }
        catch (InvalidOperationException ex) when (ex == failure)
        {
            Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
            Console.WriteLine("Appendix found: " + (root.FindChildrenByName("Appendix") != null));
        }
        history.Undo();
        Console.WriteLine($"After undo: {root.Name} (children: {root.Children.Count})");

        try
        {
            root.AtomicEdit(Publish);
        }
        catch (InvalidOperationException ex) when (ex == failure)
        {
            Console.WriteLine($"After rollback: {root.Name} (children: {root.Children.Count})");
            Console.WriteLine("Appendix found: " + (root.FindChildrenByName("Appendix") != null));
            Console.WriteLine($"Pages: {root.Pages.Count}, tags: {root.Tags.Count}, still featured: {appendix.FeaturedIn != null}");
            Console.WriteLine($"Can redo: {history.CanRedo}");
        }
    }
}
