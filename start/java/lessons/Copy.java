package lessons;

import radio.Track;

public class Copy {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var view = dusk.asReadOnly();
        Track copy = dusk.vmf().content().deepCopy();
        System.out.println("Same content: " + dusk.vmf().content().equals(copy));
        dusk.setTitle("Afterglow");
        System.out.println("View: " + view.getTitle() + ", copy: " + copy.getTitle());
    }
}
