using Mihosoft.Vmf.Sync;
using Radio;

static partial class Lessons
{
    public static void Sync()
    {
        var a = new Track { Id = "t2", Title = "Dusk" };
        var b = new Track { Id = "t2", Title = "Dusk" };
        var left = new Playlist { Tracks = { a }, CurrentTrack = a };
        var right = new Playlist { Tracks = { b } };
        var rules = new SyncMapping<Track, Track>(
            left, left.Tracks, Track.Properties.Id, id => new Track { Id = id },
            right, right.Tracks, Track.Properties.Id, id => new Track { Id = id });
        rules.Field("title", Track.Properties.Title, Track.Properties.Title);

        using var session = rules.Open(Propagation.Both, Deletion.Reject);
        a.Title = "Afterglow";
        Console.WriteLine("Before flush: " + b.Title);
        var result = session.Flush();
        if (!result.Ok) throw new InvalidOperationException(result.Issues[0].Code);
        Console.WriteLine("After flush: " + b.Title);

        a.Title = "Dawn";
        b.Title = "Night";
        var conflict = session.Flush();
        if (conflict.Ok || conflict.Writes != 0) throw new InvalidOperationException("Expected a conflict");
        Console.WriteLine($"Conflict: {conflict.Writes} writes");

        a.Title = "Afterglow"; // Withdraw the left edit. The right edit is still pending.
        if (!session.Flush().Ok) throw new InvalidOperationException("Retry failed");
        if (left.CurrentTrack != a || right.CurrentTrack != null)
            throw new InvalidOperationException("Selections must stay local");
        Console.WriteLine("Retry: " + a.Title);
    }
}
