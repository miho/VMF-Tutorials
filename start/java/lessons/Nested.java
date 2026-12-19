package lessons;

import radio.Track;

public class Nested {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var sub = dusk.vmf().changes().afterEdit(batch ->
                System.out.println(batch.changes().size() + " changes -> " + dusk.getTitle()));
        try {
            dusk.vmf().edit(() -> {
                dusk.setTitle("Afterglow");
                dusk.vmf().edit(() -> dusk.setTitle("Night"));
            });
        } finally {
            sub.unsubscribe();
        }
    }
}
