using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04b;

static partial class Lessons
{
    public static void Failure()
    {
        var root = new Node { Name = "Draft", ApprovedBy = "Ada" };
        var appendix = new Node { Name = "Appendix" };
        var cover = new Node();
        using var title = root.VmfChanges.Maintain("cover", _ =>
        {
            if (root.Cover is { Name: null } page) page.Name = root.Name;
        });
        using var approval = root.VmfChanges.Maintain("name", _ => root.ApprovedBy = "");
        void Publish()
        {
            root.Name = "Published";
            if (root.HasApproval()) throw new InvalidOperationException("Stale approval");
            root.Cover = cover;
            root.Children.Add(appendix);
            root.Pages.Put("Appendix", 12);
            root.Tags.Add("public");
            root.Featured = appendix;
            root.RequireValid();
        }
        using var done = root.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"Failed: {batch.Failure != null}"));
        using var history = UndoHistory.Open(root);
        try
        {
            root.Edit(Publish);
        }
        catch (ModelValidationException ex) when (!ex.Report.IsValid)
        {
            Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
            Console.WriteLine($"Cover title: {cover.Name}");
            Console.WriteLine("Appendix found: " + (root.FindChildrenByName("Appendix") != null));
        }
        history.Undo();
        Console.WriteLine($"After undo: {root.Name} (children: {root.Children.Count})");

        try
        {
            root.AtomicEdit(Publish);
        }
        catch (ModelValidationException ex) when (!ex.Report.IsValid)
        {
            Console.WriteLine($"After rollback: {root.Name} (children: {root.Children.Count})");
            Console.WriteLine("Appendix found: " + (root.FindChildrenByName("Appendix") != null));
            Console.WriteLine($"Pages: {root.Pages.Count}, tags: {root.Tags.Count}, still featured: {appendix.FeaturedIn != null}");
            Console.WriteLine($"Can redo: {history.CanRedo}");
            Console.WriteLine($"Cover restored: {root.Cover == null && cover.Name == null}");
            Console.WriteLine($"Approval restored: {root.HasApproval()}");
        }
    }
}

namespace Eu.Mihosoft.Vmf.Tutorial04b
{
    public sealed partial class Node
    {
        private static partial Behavior CreateDefaultBehavior() => new Approval();

        private sealed class Approval : Behavior
        {
            public bool HasApproval(Node caller) => !string.IsNullOrEmpty(caller.ApprovedBy);
        }
    }
}
