package lessons;

import eu.mihosoft.vmf.runtime.core.VMFReferences;
import radio.Playlist;
import radio.Track;

public class References {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).withCurrentTrack(dusk).build();

        try (var index = VMFReferences.index(player)) {
            var use = index.findUsages(dusk).get(0);
            System.out.println(use.getProperty().getName());
            player.setCurrentTrack(null);
            System.out.println("Uses: " + index.findUsages(dusk).size());
        }
    }
}
