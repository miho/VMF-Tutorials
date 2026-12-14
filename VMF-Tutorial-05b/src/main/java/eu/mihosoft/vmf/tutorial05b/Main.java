package eu.mihosoft.vmf.tutorial05b;

import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        var mode = VMFJacksonModule.RUNTIME_TYPE.EXPERIMENTAL;
        var mapper = new ObjectMapper().registerModule(VMFJacksonModule.newInstance(mode));

        Track track = Track.newBuilder().withTitle("Daybreak").withSeconds(180).build();
        String json = mapper.writeValueAsString(track);
        System.out.println(json);
        Track copy = mapper.readValue(json, Track.class);
        checkTrack(track, copy);

        Track second = Track.newBuilder().withTitle("Dusk").withSeconds(210).build();
        Playlist playlist = Playlist.newBuilder().withTracks(track, second).build();
        playlist.setCurrentTrack(track);

        Path directory = Files.createDirectories(Path.of("build", "tutorial-output"));
        Path file = directory.resolve("playlist.json");
        mapper.writeValue(file.toFile(), playlist);
        System.out.println(Files.readString(file));
        Playlist loaded = mapper.readValue(file.toFile(), Playlist.class);
        if (loaded.getTracks().size() != 2 || loaded.getCurrentTrack() != null) {
            throw new AssertionError("Expected two tracks and no current track");
        }
        checkTrack(track, loaded.getTracks().get(0));
        checkTrack(second, loaded.getTracks().get(1));

        saveWithReferences(playlist);
    }

    private static void saveWithReferences(Playlist playlist) throws IOException {
        var mode = VMFJacksonModule.RUNTIME_TYPE.EXPERIMENTAL;
        var mapper = new ObjectMapper().registerModule(
                VMFJacksonModule.newInstance(mode).withReferences(true));
        String json = mapper.writeValueAsString(playlist);
        System.out.println(json);
        Playlist restored = mapper.readValue(json, Playlist.class);
        if (restored.getCurrentTrack() != restored.getTracks().get(0)) {
            throw new AssertionError("Expected the current track to be the first track in the loaded playlist");
        }
    }

    private static void checkTrack(Track original, Track copy) {
        if (copy == original || !original.getTitle().equals(copy.getTitle())
                || original.getSeconds() != copy.getSeconds()) {
            throw new AssertionError("Expected a new track with the original title and duration");
        }
    }
}
