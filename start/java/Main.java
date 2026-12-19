import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;
import radio.Playlist;
import radio.Track;

import java.io.IOException;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        var daybreak = Track.newBuilder().withId("t1").withTitle("Daybreak").build();
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var playlist = Playlist.newInstance();
        playlist.getTracks().add(daybreak);
        playlist.getTracks().add(dusk);
        playlist.setCurrentTrack(dusk);

        var mapper = new ObjectMapper().registerModule(
                VMFJacksonModule.newInstance().withReferences(true));
        var output = Path.of("build/java.json");
        mapper.writeValue(output.toFile(), playlist);

        var input = args.length == 0 ? output : Path.of(args[0]);
        var restored = mapper.readValue(input.toFile(), Playlist.class);
        var current = restored.getCurrentTrack();
        if (current == null || current != restored.getTracks().get(1)
                || current.getPlaylist() != restored) {
            throw new AssertionError("Expected the second track in the restored playlist");
        }
        System.out.println("Now playing: " + current.getTitle());
    }
}
