using Mihosoft.Vmf.Runtime;
using Radio;

static partial class Lessons
{
    public static void Journal()
    {
        var original = new Track { Id = "t2", Title = "Dusk" };
        var working = ModelSnapshot.Reflection.DeepCopy(original);
        var binding = ModelSnapshot.CreateJournalBinding("radio");
        using var history = UndoHistory.Open(working);
        using var recorder = JournalRecorder<Track>.Open(
            working, ModelSnapshot.Registry, binding, "start");
        working.Title = "Afterglow";
        recorder.PublishFrame();
        history.Undo();
        recorder.PublishFrame();
        history.Redo();
        var journal = recorder.Finish();
        var replay = JournalReplayer.Replay(original, binding, "start", 0,
            journal, ModelSnapshot.Registry);
        Console.WriteLine($"{original.Title} -> {replay.Title} at {journal.Transactions.Count}");
    }
}
