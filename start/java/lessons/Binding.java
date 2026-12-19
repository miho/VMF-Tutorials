package lessons;

import radio.Playlist;
import radio.Track;

public class Binding {
    public static void main(String[] args) {
        var player = Playlist.newInstance();
        var view = player.asReadOnly().getTracks();
        var sub = view.addChangeListener(change -> {
            if (change.wasAdded()) {
                System.out.println("Add at " + change.added().indices()[0]);
            }
        });
        try {
            player.getTracks().add(Track.newBuilder().withTitle("Dusk").build());
        } finally {
            sub.unsubscribe();
        }
    }
}
