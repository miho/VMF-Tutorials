package lessons;

import eu.mihosoft.vmf.runtime.core.UndoHistory;
import eu.mihosoft.vmf.runtime.core.journal.JournalBinding;
import eu.mihosoft.vmf.runtime.core.journal.JournalRecorder;
import eu.mihosoft.vmf.runtime.core.journal.JournalReplayer;
import radio.Track;

public class Journal {
    public static void main(String[] args) {
        var original = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        Track working = original.vmf().content().deepCopy();
        var binding = JournalBinding.forModel("radio", 1, Track.class);
        try (var history = UndoHistory.open(working);
             var recorder = JournalRecorder.open(working, binding, "start")) {
            working.setTitle("Afterglow");
            recorder.publishFrame();
            history.undo();
            var first = recorder.publishSegment().orElseThrow();
            history.redo();
            var last = recorder.finish();
            var restored = JournalReplayer.replay(original, binding, "start", 0, first);
            var replay = JournalReplayer.replay(restored, binding, "start", 2, last);
            System.out.println(original.getTitle() + " -> " + replay.getTitle()
                    + " at " + last.transactions().get(0).sequence());
        }
    }
}
