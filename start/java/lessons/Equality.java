package lessons;

import radio.Track;

public class Equality {
    public static void main(String[] args) {
        var a = Track.newBuilder().withTitle("Dusk").build();
        var b = Track.newBuilder().withTitle("Dusk").build();
        System.out.println("Same object: " + (a == b));
        System.out.println("Same content: " + a.vmf().content().equals(b));
    }
}
