using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Nested()
    {
        var dusk = new Track { Title = "Dusk" };
        using var sub = dusk.VmfChanges.AfterEdit(batch =>
            Console.WriteLine($"{batch.Changes.Count} changes -> {dusk.Title}"));
        dusk.Edit(() =>
        {
            dusk.Title = "Afterglow";
            dusk.Edit(() => dusk.Title = "Night");
        });
    }
}
