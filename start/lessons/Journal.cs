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
        var first = recorder.PublishSegment() ?? throw new InvalidOperationException();
        history.Redo();
        var last = recorder.Finish();
        var restored = JournalReplayer.Replay(original, binding, "start", 0, first, ModelSnapshot.Registry);
        var replay = JournalReplayer.Replay(restored, binding, "start", 2, last, ModelSnapshot.Registry);
        Console.WriteLine($"{original.Title} -> {replay.Title} at {last.Transactions[0].Sequence}");
    }
}
