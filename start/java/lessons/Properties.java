package lessons;

import radio.Track;

public class Properties {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var title = Track.Properties.title;
        title.set(dusk, title.get(dusk) + " (live)");
        System.out.println(dusk.getTitle());
    }
}
