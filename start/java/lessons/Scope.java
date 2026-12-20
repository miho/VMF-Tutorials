package lessons;

import radio.Playlist;
import radio.Track;

public class Scope {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).build();
        var changes = player.vmf().changes();
        var local = changes.addLocalListener(c -> System.out.println("Local: " + c.propertyName()));
        var tree = changes.addRecursiveListener(c -> System.out.println("Tree: " + c.propertyName()));
        try {
            dusk.setTitle("Afterglow");
            player.setCurrentTrack(dusk);
        } finally {
            tree.unsubscribe();
            local.unsubscribe();
        }
    }
}
