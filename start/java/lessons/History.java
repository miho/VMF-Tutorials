package lessons;

import eu.mihosoft.vmf.runtime.core.Change;
import radio.Playlist;
import radio.Track;

public class History {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).build();
        var changes = player.vmf().changes();
        changes.start();
        changes.startTransaction();
        player.vmf().edit(() -> {
            dusk.setTitle("Afterglow");
            player.setCurrentTrack(dusk);
        });
        changes.publishTransaction();
        changes.stop();

        var command = changes.transactions().get(0);
        if (!command.isUndoable()) throw new IllegalStateException("Cannot undo");
        command.undo();
        System.out.println("Undo: " + dusk.getTitle() + ", selected: " + (player.getCurrentTrack() != null));
        for (Change change : command.changes()) {
            change.apply(change.object());
        }
        System.out.println("Redo: " + dusk.getTitle() + ", selected: " + (player.getCurrentTrack() == dusk));
    }
}
