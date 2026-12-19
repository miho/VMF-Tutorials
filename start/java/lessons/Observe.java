package lessons;

import radio.Track;

public class Observe {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var sub = Track.Properties.title.observe(dusk, change ->
                System.out.println(change.oldValue() + " -> " + change.newValue()));
        try {
            dusk.setTitle("Afterglow");
        } finally {
            sub.unsubscribe();
        }
        dusk.setTitle("Night");
    }
}
