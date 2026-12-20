package lessons;

import radio.Playlist;
import radio.Track;

public class Copy {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).withCurrentTrack(dusk).build();
        Playlist draft = player.vmf().content().deepCopy();
        dusk.setTitle("Afterglow");
        System.out.println("Original: " + dusk.getTitle());
        System.out.println("Draft: " + draft.getTracks().get(0).getTitle());
        System.out.println("Draft selects its own track: " + (draft.getCurrentTrack() == draft.getTracks().get(0)));
    }
}
