using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void History()
    {
        var dusk = new Track { Id = "t2", Title = "Dusk" };
        var player = new Playlist { Tracks = { dusk } };
        var changes = player.VmfChanges;
        changes.Start();
        changes.StartTransaction();
        player.Edit(() =>
        {
            dusk.Title = "Afterglow";
            player.CurrentTrack = dusk;
        });
        var command = changes.PublishTransaction() ?? throw new InvalidOperationException("Empty command");
        changes.Stop();

        if (!command.Undo()) throw new InvalidOperationException("Cannot undo");
        Console.WriteLine($"Undo: {dusk.Title}, selected: {player.CurrentTrack != null}");
        if (!command.Redo()) throw new InvalidOperationException("Cannot redo");
        Console.WriteLine($"Redo: {dusk.Title}, selected: {player.CurrentTrack == dusk}");
    }
}
