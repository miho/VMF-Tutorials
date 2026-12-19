package lessons;

import radio.Track;

public class Reflect {
    public static void main(String[] args) {
        var builder = Track.type().newBuilder();
        var track = (Track) builder.with("title", "Dusk").build();
        System.out.println(track.getTitle());
    }
}
