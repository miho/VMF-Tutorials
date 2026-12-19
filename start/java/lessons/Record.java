package lessons;

import radio.Track;

public class Record {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var changes = dusk.vmf().changes();
        changes.start();
        dusk.setTitle("Afterglow");
        changes.stop();
        dusk.setTitle("Night");
        System.out.println("Recorded: " + changes.all().size());
        System.out.println("Now: " + dusk.getTitle());
    }
}
