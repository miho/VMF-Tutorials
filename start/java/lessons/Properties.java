package lessons;

import radio.Track;

public class Properties {
    public static void main(String[] args) {
        var title = Track.Properties.title;
        var day = Track.newBuilder().withTitle("  Daybreak").build();
        var dusk = Track.newBuilder().withTitle("Dusk  ").build();
        for (var track : new Track[]{day, dusk}) {
            title.set(track, title.get(track).strip());
            System.out.println("[" + track.getTitle() + "]");
        }
    }
}
