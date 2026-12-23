import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import eu.mihosoft.vmf.runtime.core.VObject;
import eu.mihosoft.vmf.runtime.core.journal.JournalBinding;
import flow.Arrow;
import flow.Diagram;
import flow.Step;
import java.util.IdentityHashMap;
import java.util.List;

// The browser identifies an arrow by its two step IDs, in order.
final class FlowIds implements JournalBinding {
    private final JournalBinding types = JournalBinding.forModel("flow", 1, Diagram.class);
    private final IdentityHashMap<VObject, String> creating = new IdentityHashMap<>();
    private final ObjectMapper json = new ObjectMapper();

    public String modelId() { return "flow"; }
    public int modelVersion() { return 1; }
    public String type(VObject item) { return types.type(item); }

    public VObject create(String type, String id) {
        var item = types.create(type, id);
        // Java checks a newly allocated object's ID before filling its fields.
        if (item instanceof Step step) step.setId(id.substring("step/".length()));
        if (item instanceof Arrow) creating.put(item, id);
        return item;
    }

    public String id(VObject item) {
        if (item instanceof Diagram) return "diagram";
        if (item instanceof Step step) return "step/" + step.getId();
        var arrow = (Arrow) item;
        if (arrow.getFrom() == null || arrow.getTo() == null) return creating.get(item);
        creating.remove(item);
        try {
            return "arrow/" + json.writeValueAsString(List.of(arrow.getFrom().getId(), arrow.getTo().getId()));
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException(e);
        }
    }
}
