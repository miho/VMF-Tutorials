using Radio;

var daybreak = new Track { Id = "t1", Title = "Daybreak" };
var dusk = new Track { Id = "t2", Title = "Dusk" };
var playlist = new Playlist();
playlist.Tracks.Add(daybreak);
playlist.Tracks.Add(dusk);
playlist.CurrentTrack = dusk;

const string output = "build/csharp.json";
File.WriteAllText(output, ModelSnapshot.Write(playlist));

var input = args.Length == 0 ? output : args[0];
var restored = ModelSnapshot.Read<Playlist>(File.ReadAllText(input));
var current = restored.CurrentTrack;
if (current is null || !ReferenceEquals(current, restored.Tracks[1])
    || !ReferenceEquals(current.Playlist, restored))
{
    throw new InvalidOperationException("Expected the second track in the restored playlist");
}
Console.WriteLine($"Now playing: {current.Title}");
