package eu.mihosoft.vmf.tutorial17b;

import eu.mihosoft.vmf.protobuf.VMFProtobuf;
import eu.mihosoft.vmf.runtime.core.ModelRegistry;

import java.util.List;

public class Main {
    public static void main(String[] args) {
        Document draft = Document.newBuilder().withId("d1").withTitle("Draft").build();
        var types = Document.type().reflect().allTypes();
        var codec = new VMFProtobuf(new ModelRegistry(List.of(types)));

        byte[] snapshot = codec.write(Document.class, draft);
        draft.setTitle("Published");
        Document restored = codec.read(Document.class, snapshot);

        System.out.println("Now: " + draft.getTitle());
        System.out.println("Saved: " + restored.getTitle());
    }
}
