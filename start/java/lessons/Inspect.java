package lessons;

import radio.Track;

public class Inspect {
    public static void main(String[] args) {
        var track = Track.newInstance();
        track.vmf().reflect().properties().stream()
                .map(property -> property.getName())
                .sorted()
                .forEach(System.out::println);
    }
}
