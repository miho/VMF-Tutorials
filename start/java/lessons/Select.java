package lessons;

import radio.Playlist;
import radio.Track;

public class Select {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).build();
        player.setCurrentTrack(dusk);
        player.getTracks().get(0).setTitle("Afterglow");
        System.out.println(player.getCurrentTrack().getTitle());
        player.setCurrentTrack(null);
        System.out.println("Tracks: " + player.getTracks().size());
    }
}
