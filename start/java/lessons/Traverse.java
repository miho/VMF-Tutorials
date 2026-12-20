package lessons;

import eu.mihosoft.vmf.runtime.core.VIterator.IterationStrategy;
import radio.Playlist;
import radio.Track;

public class Traverse {
    public static void main(String[] args) {
        var day = Track.newBuilder().withTitle("Daybreak").build();
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(day).withCurrentTrack(dusk).build();

        for (var mode : new IterationStrategy[]{IterationStrategy.CONTAINMENT_TREE, IterationStrategy.UNIQUE_NODE}) {
            var titles = player.vmf().content().stream(Track.class, mode)
                    .map(Track::getTitle).sorted().toList();
            System.out.println(mode + ": " + String.join(", ", titles));
        }
    }
}
