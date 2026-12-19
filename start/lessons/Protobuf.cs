using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Protobuf(string? path)
    {
        var day = new Track { Id = "t1", Title = "Daybreak" };
        var player = new Playlist { Tracks = { day }, CurrentTrack = day };
        var registry = ModelSnapshot.Registry;
        byte[] bytes = SnapshotProtobuf.Write(player, registry);
        File.WriteAllBytes("build/csharp.pb", bytes);

        var input = path == null ? bytes : File.ReadAllBytes(path);
        var restored = SnapshotProtobuf.Read<Playlist>(input, registry);
        if (restored.CurrentTrack != restored.Tracks[0])
            throw new InvalidOperationException("Selection lost");
        Console.WriteLine("Protobuf: " + restored.CurrentTrack!.Title);
    }
}
