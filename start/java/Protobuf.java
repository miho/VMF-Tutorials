import eu.mihosoft.vmf.protobuf.VMFProtobuf;
import eu.mihosoft.vmf.runtime.core.ModelRegistry;
import radio.Playlist;
import radio.Track;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

public class Protobuf {
    public static void main(String[] args) throws IOException {
        var dusk = Track.newBuilder().withId("t2").withTitle("Dusk").build();
        var player = Playlist.newBuilder().withTracks(dusk).withCurrentTrack(dusk).build();
        var models = new ModelRegistry(List.of(Playlist.type().reflect().allTypes()));
        var codec = new VMFProtobuf(models);
        byte[] bytes = codec.write(Playlist.class, player);
        Files.write(Path.of("build/java.pb"), bytes);

        var input = args.length == 0 ? bytes : Files.readAllBytes(Path.of(args[0]));
        var restored = codec.read(Playlist.class, input);
        if (restored.getCurrentTrack() != restored.getTracks().get(0)) {
            throw new AssertionError("Selection lost");
        }
        System.out.println("Protobuf: " + restored.getCurrentTrack().getTitle());
    }
}
