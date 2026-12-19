package lessons;

import eu.mihosoft.vmf.runtime.core.VMFReferences;
import radio.Playlist;
import radio.Track;

public class References {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).withCurrentTrack(dusk).build();
        for (var use : VMFReferences.findUsages(player, dusk)) {
            System.out.println(use.getProperty().getName());
        }
    }
}
