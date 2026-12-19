import radio.Playlist;
import radio.Track;

public class Edit {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).build();

        var sub = player.vmf().changes().afterEdit(batch -> {
            if (batch.failure().isPresent()) return;
            System.out.println(batch.changes().size() + " changes -> " + player.getCurrentTrack().getTitle());
        });
        try {
            player.vmf().edit(() -> {
                dusk.setTitle("Afterglow");
                player.setCurrentTrack(dusk);
            });
        } finally {
            sub.unsubscribe();
        }
    }
}
