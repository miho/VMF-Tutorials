package lessons;

import eu.mihosoft.vmf.runtime.core.journal.JournalBinding;
import eu.mihosoft.vmf.runtime.core.journal.JournalRecorder;
import eu.mihosoft.vmf.runtime.core.journal.JournalReplayer;
import radio.Track;

public class Journal {
    public static void main(String[] args) {
        var original = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        Track working = original.vmf().content().deepCopy();
        var binding = JournalBinding.forModel("radio", 1, Track.class);
        var frame = JournalRecorder.recordFrame(working, binding, "start", 0,
                track -> track.setTitle("Afterglow"));
        var replay = JournalReplayer.replay(original, binding, "start", 0, frame);
        System.out.println(original.getTitle() + " -> " + replay.getTitle());
    }
}
