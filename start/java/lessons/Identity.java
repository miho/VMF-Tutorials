package lessons;

import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;
import radio.Playlist;
import radio.Track;

public class Identity {
    public static void main(String[] args) throws java.io.IOException {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).withCurrentTrack(dusk).build();
        var mapper = new ObjectMapper().registerModule(
                VMFJacksonModule.newInstance().withReferences(true));
        String json = mapper.writeValueAsString(player);
        System.out.println(json);
        var restored = mapper.readValue(json, Playlist.class);
        boolean same = restored.getCurrentTrack() == restored.getTracks().get(0);
        System.out.println("Same track: " + same);
    }
}
