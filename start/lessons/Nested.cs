using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04b;

static partial class Lessons
{
    public static void Nested()
    {
        var root = new Node { Name = "Draft" };

        using var done = root.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"Refresh: {root.Name} ({batch.Changes.Count} changes)"));
        root.Edit(() =>
        {
            root.Name = "Published";
            root.Edit(() => root.Children.Add(new Node { Name = "Appendix" }));
        });
    }
}
