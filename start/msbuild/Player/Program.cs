using Radio;

var dusk = new Track { Id = "t2", Title = "Dusk" };
var player = new Playlist { Tracks = { dusk }, CurrentTrack = dusk };
Console.WriteLine($"Now playing: {player.CurrentTrack.Title}");
