package lessons;

import radio.Track;

public class View {
    public static void main(String[] args) {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var view = dusk.asReadOnly();
        System.out.println(view.getTitle());
        dusk.setTitle("Afterglow");
        System.out.println(view.getTitle());
    }
}
