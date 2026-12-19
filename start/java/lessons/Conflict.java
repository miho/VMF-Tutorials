package lessons;

import eu.mihosoft.vmf.sync.Deletion;
import eu.mihosoft.vmf.sync.Propagation;
import eu.mihosoft.vmf.sync.SyncMapping;
import radio.Playlist;
import radio.Track;

public class Conflict {
    public static void main(String[] args) {
        var a = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var b = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var left = Playlist.newBuilder().withTracks(a).build();
        var right = Playlist.newBuilder().withTracks(b).build();
        var rules = new SyncMapping<Track, Track>(
                left, left.getTracks(), Track.Properties.id, id -> Track.newBuilder().withId(id).build(),
                right, right.getTracks(), Track.Properties.id, id -> Track.newBuilder().withId(id).build());
        rules.field("title", Track.Properties.title, Track.Properties.title);

        try (var session = rules.open(Propagation.BOTH, Deletion.REJECT)) {
            a.setTitle("Dawn");
            b.setTitle("Night");
            var conflict = session.flush();
            if (conflict.ok() || conflict.writes() != 0) throw new AssertionError("Expected a conflict");
            System.out.println("Conflict: " + conflict.writes() + " writes");

            a.setTitle("Dusk"); // Withdraw the left edit. The right edit is still pending.
            if (!session.flush().ok()) throw new AssertionError("Retry failed");
            System.out.println("Retry: " + a.getTitle());
        }
    }
}
