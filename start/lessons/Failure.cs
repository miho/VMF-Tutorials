using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Failure()
    {
        var dusk = new Track { Title = "Dusk" };
        using var sub = dusk.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"Failed: {batch.Failure != null}"));
        try
        {
            dusk.Edit(() =>
            {
                dusk.Title = "Night";
                throw new InvalidOperationException("Import interrupted");
            });
        }
        catch (InvalidOperationException)
        {
            Console.WriteLine($"Title: {dusk.Title}");
        }
    }
}
