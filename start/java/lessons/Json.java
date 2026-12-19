package lessons;

import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;
import radio.Track;

public class Json {
    public static void main(String[] args) throws java.io.IOException {
        var dusk = Track.newBuilder().withTitle("Dusk").build();
        var mapper = new ObjectMapper().registerModule(VMFJacksonModule.newInstance());
        String json = mapper.writeValueAsString(dusk);
        System.out.println(json);
        Track restored = mapper.readValue(json, Track.class);
        System.out.println(restored.getTitle());
    }
}
