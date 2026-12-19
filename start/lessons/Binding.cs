using System.Collections.Specialized;
using Radio;

static partial class Lessons
{
    public static void Binding()
    {
        var player = new Playlist();
        var view = (INotifyCollectionChanged)player.AsReadOnly().Tracks;
        NotifyCollectionChangedEventHandler log = (_, e) =>
            Console.WriteLine($"{e.Action} at {e.NewStartingIndex}");
        view.CollectionChanged += log;
        player.Tracks.Add(new Track { Title = "Dusk" });
        view.CollectionChanged -= log;
    }
}
