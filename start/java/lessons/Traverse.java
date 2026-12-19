package lessons;

import eu.mihosoft.vmf.runtime.core.VIterator.IterationStrategy;
import radio.Playlist;
import radio.Track;

public class Traverse {
    public static void main(String[] args) {
        var day = Track.newBuilder().withTitle("Daybreak").build();
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(day, dusk).withCurrentTrack(dusk).build();

        player.vmf().content().stream(Track.class, IterationStrategy.CONTAINMENT_TREE)
                .forEach(track -> System.out.println(track.getTitle()));
    }
}
