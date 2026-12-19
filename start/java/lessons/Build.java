package lessons;

import radio.Track;

public class Build {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        System.out.println(dusk.getId() + " plays " + dusk.getTitle());
    }
}
