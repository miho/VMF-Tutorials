import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;
import eu.mihosoft.vmf.runtime.core.journal.ChangeJournal;
import eu.mihosoft.vmf.runtime.core.journal.JournalBinding;
import eu.mihosoft.vmf.runtime.core.journal.JournalRecorder;
import eu.mihosoft.vmf.runtime.core.journal.JournalReplayer;
import flow.Diagram;
import java.nio.file.Path;

public class Replay {
    public static void main(String[] args) throws Exception {
        var json = new ObjectMapper().registerModule(VMFJacksonModule.newInstance().withReferences(true));
        var file = (ObjectNode) json.readTree(Path.of(args[0]).toFile());
        var frames = file.required("frames").requireNonNull();
        var binding = JournalBinding.forModel("flow", 2, Diagram.class);
        String id = file.required("checkpointId").textValue();
        Diagram live = json.treeToValue(file.required("checkpoint"), Diagram.class);
        int sequence = 0;
        for (var entry : frames) {
            var journal = json.treeToValue(entry.required("journal"), ChangeJournal.class);
            live = JournalReplayer.replay(live, binding, id, sequence++, journal);
        }

        // Publish the move and rename as one frame on the same live model.
        try (var recorder = JournalRecorder.open(live, binding, id, sequence)) {
            var step = live.getSteps().get(0);
            live.vmf().atomicEdit(() -> {
                step.setName(args[2]);
                step.setX(step.getX() + 80);
                step.setY(step.getY() + 40);
                step.vmf().content().requireValid();
            });
            file.withArray("frames").addObject().put("label", "Java · " + args[2])
                    .set("journal", json.valueToTree(recorder.publishSegment().orElseThrow()));
        }
        json.writeValue(Path.of(args[1]).toFile(), file);
    }
}
