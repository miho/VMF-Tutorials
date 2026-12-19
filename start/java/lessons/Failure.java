package lessons;

import radio.Track;

public class Failure {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var sub = dusk.vmf().changes().afterEdit(batch ->
                System.out.println("Failed: " + batch.failure().isPresent()));
        try {
            dusk.vmf().edit(() -> {
                dusk.setTitle("Night");
                throw new IllegalStateException("Import interrupted");
            });
        } catch (IllegalStateException ex) {
            System.out.println("Title: " + dusk.getTitle());
        } finally {
            sub.unsubscribe();
        }
    }
}
