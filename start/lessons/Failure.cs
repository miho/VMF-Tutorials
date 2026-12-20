using Mihosoft.Vmf.Runtime;
using Eu.Mihosoft.Vmf.Tutorial04b;

static partial class Lessons
{
    public static void Failure()
    {
        var root = new Node { Name = "Draft" };

        using var done = root.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"Failed: {batch.Failure != null}"));
        try
        {
            root.Edit(() =>
            {
                root.Name = "Published";
                throw new InvalidOperationException("Missing appendix");
            });
        }
        catch (InvalidOperationException)
        {
            Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
        }
    }
}
