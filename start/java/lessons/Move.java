package lessons;

import radio.Playlist;
import radio.Track;

public class Move {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var first = Playlist.newBuilder().withTracks(dusk).withCurrentTrack(dusk).build();
        var second = Playlist.newInstance();
        second.getTracks().add(dusk);

        System.out.println("First list: " + first.getTracks().size());
        System.out.println("New owner: " + (dusk.getPlaylist() == second));
        System.out.println("Still selected: " + (first.getCurrentTrack() == dusk));
        first.setCurrentTrack(null);
    }
}
