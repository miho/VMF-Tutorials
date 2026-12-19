package lessons;

import radio.Playlist;
import radio.Track;

public class Scope {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).build();
        var sub = player.vmf().changes().addRecursiveListener(change ->
                System.out.println(change.propertyName()));
        try {
            dusk.setTitle("Afterglow");
            player.setCurrentTrack(dusk);
        } finally {
            sub.unsubscribe();
        }
    }
}
