package eu.mihosoft.vmf.tutorial17;

import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.jackson.VMFJacksonModule;
import eu.mihosoft.vmf.jackson.VMFDocumentFormat;
import eu.mihosoft.vmf.jackson.VMFJournalCodec;
import eu.mihosoft.vmf.runtime.core.journal.ChangeJournal;
import eu.mihosoft.vmf.runtime.core.journal.JournalBinding;
import eu.mihosoft.vmf.runtime.core.journal.JournalRecorder;
import eu.mihosoft.vmf.runtime.core.journal.JournalReplayer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;

public class Main {
    private static final String CHECKPOINT_ID = "draft-v1";
    private static final JournalBinding BINDING =
            JournalBinding.forModel("tutorial17.document", 1, Document.class);

    public static void main(String[] args) throws IOException {
        var mapper = new ObjectMapper().registerModule(VMFJacksonModule.newInstance());
        Path directory = Files.createDirectories(Path.of("build", "tutorial-output"));
        Path checkpointFile = directory.resolve("checkpoint.json");

        Document working = Document.newBuilder().withId("doc-1").withTitle("Draft").build();
        mapper.writeValue(checkpointFile.toFile(), working);

        ChangeJournal journal;
        try (JournalRecorder recorder = JournalRecorder.start(working, BINDING, CHECKPOINT_ID, 0)) {
            working.setTitle("Ready to publish");
            working.getTags().add("reviewed");
            recorder.publishFrame();

            working.setTitle("Published");
            recorder.publishFrame();

            journal = recorder.finish();
        }
        for (var frame : journal.transactions()) {
            int count = frame.operations().size();
            System.out.printf("Frame %d: %d operation%s%n", frame.sequence(), count, count == 1 ? "" : "s");
        }

        for (VMFDocumentFormat format : VMFDocumentFormat.values()) {
            String extension = format.name().toLowerCase(Locale.ROOT);
            Path journalFile = directory.resolve("journal." + extension);
            Files.writeString(journalFile, VMFJournalCodec.write(journal, format));

            Document checkpoint = mapper.readValue(checkpointFile.toFile(), Document.class);
            ChangeJournal decoded = VMFJournalCodec.read(Files.readString(journalFile), format);
            Document result = JournalReplayer.replay(checkpoint, BINDING, CHECKPOINT_ID, decoded);

            if (checkpoint == result || !"Draft".equals(checkpoint.getTitle()) || !checkpoint.getTags().isEmpty()) {
                throw new IllegalStateException("Replay must leave the loaded checkpoint intact");
            }
            if (!working.getTitle().equals(result.getTitle())
                    || !List.copyOf(working.getTags()).equals(result.getTags())) {
                throw new IllegalStateException("Replay differs from the recorded edit");
            }
            System.out.printf("%s replay: %s %s%n", format, result.getTitle(), result.getTags());
        }
    }
}
