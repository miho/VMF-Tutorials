import { JournalRecorder, Journal, type ModelChange } from "@mihosoft/vmf-runtime";
import { Arrow, Diagram, example, type Point, read, Step, validateDiagram } from "./diagram.js";
import { ModelSnapshot } from "./build/generated-src/vmf-main-typescript/flow/model.g.js";

// Flow has one diagram and at most one connection per directed pair of steps.
// Ports and labels can change without changing the identity of a connection.
function idOf(item: object) {
    if (item instanceof Step) return "step/" + item.id;
    if (item instanceof Arrow) return "arrow/" + JSON.stringify([item.from!.id, item.to!.id]);
    return "diagram";
}

function describe(changes: readonly ModelChange[], undo: boolean) {
    const [first] = changes;
    const steps = changes.filter(c => c.property === "steps");
    if (steps.length) {
        const item = steps[0].values![0] as Step;
        return (steps[0].kind === "add" ? (undo ? "Restored " : "Added ") : "Removed ") +
            (steps.length === 1 ? item.name || "step" : steps.length + " steps");
    }
    const edge = first.property === "arrows" ? first.values![0] : first.source;
    if (edge instanceof Arrow) {
        const action = first.kind === "remove" ? "Disconnected" : first.kind === "add" ? "Connected" :
            first.property === "label" ? "Labeled" : "Rerouted";
        return action + " " + edge.from!.name + " → " + edge.to!.name;
    }
    if (first.property === "x" || first.property === "y") {
        const count = new Set(changes.map(c => c.source)).size;
        return "Moved " + (count === 1 ? (first.source as Step).name : count + " steps");
    }
    const field = first.property === "name" ? "Renamed" : "Changed " + first.property;
    return field + " · " + (first.oldValue || "—") + " → " + (first.newValue || "—");
}

type Frame = { label: string, text: string };

export class Recording {
    readonly journal;
    readonly frames: Frame[] = [];
    readonly bounds: Point[] = [];
    readonly checkpoint;
    private recorder?: JournalRecorder<Diagram>;

    constructor(base: Diagram, checkpointId: string = crypto.randomUUID()) {
        this.journal = new Journal<Diagram>(ModelSnapshot.registry, "flow", 1, checkpointId, { idOf });
        this.checkpoint = this.journal.copyCheckpoint(base, 0);
        this.extendBounds(base);
    }

    // Fit once across the whole recording, including steps deleted before saving.
    private extendBounds(model: Diagram) {
        for (const { x, y } of model.steps) {
            if (!this.bounds.length) this.bounds.push({ x, y }, { x, y });
            const [low, high] = this.bounds;
            low.x = Math.min(low.x, x);
            low.y = Math.min(low.y, y);
            high.x = Math.max(high.x, x);
            high.y = Math.max(high.y, y);
        }
    }

    attach(live: Diagram) {
        this.recorder = JournalRecorder.open(live, this.journal, this.frames.length);
    }

    close() { this.recorder?.close(); }

    // Keep the live verifier between edits. Each slider position still needs a
    // standalone V1 document so the other three runtimes can replay it directly.
    private append(label: string, live: Diagram) {
        const frame = this.recorder!.publishFrame();
        if (!frame) return;
        const text = JSON.stringify({
            format: "vmf-journal", version: 1,
            model: { id: this.journal.model, version: this.journal.version },
            root: this.journal.rootId(live),
            base: { checkpoint: this.journal.checkpoint, sequence: frame.sequence - 1 },
            transactions: [frame]
        });
        this.frames.push({ label, text });
        this.extendBounds(live);
        // A recorder remembers detached objects. Rotate after removal so an
        // undo or reconnect includes the full definition in its own segment.
        if (frame.operations.some(op => op.kind === "LIST_REMOVE" || op.kind === "LIST_SET")) {
            this.close();
            this.attach(live);
        }
    }

    capture(command: string, live: Diagram, changes: readonly ModelChange[]) {
        const prefix = command === "undo" ? "Undo · " : command === "redo" ? "Redo · " : "";
        this.append(prefix + describe(changes, command === "undo"), live);
    }

    // Play forward from the last preview, or rewind to an independent checkpoint.
    seek(position: number, previous?: { position: number, model: Diagram }) {
        let { model, position: sequence } = previous && previous.position <= position ? previous :
            { model: this.journal.copyCheckpoint(this.checkpoint, 0), position: 0 };
        while (sequence < position) {
            ({ model, sequence } = this.journal.replay(model, sequence, this.frames[sequence].text));
        }
        return { model, position };
    }

    save() {
        return JSON.stringify({
            format: "vmf-flow-recording", version: 1, checkpointId: this.journal.checkpoint,
            checkpoint: JSON.parse(ModelSnapshot.write(this.checkpoint)),
            frames: this.frames.map(f => ({ label: f.label, journal: JSON.parse(f.text) }))
        });
    }

    // Follow the changed object in the inspector as the playhead moves.
    focus(model: Diagram, position: number) {
        if (!position) return model.steps.toArray()[0];
        const [op] = JSON.parse(this.frames[position - 1].text).transactions[0].operations;
        const id = op.kind === "LIST_ADD" ? op.after[0].text : op.target;
        return [...model.steps, ...model.arrows].find(item => idOf(item) === id);
    }

    static open(text: string) {
        const data = JSON.parse(text);
        if (data?.format !== "vmf-flow-recording") return { live: read(text) };
        if (data.version !== 1 || typeof data.checkpointId !== "string" || !Array.isArray(data.frames))
            throw new Error("Expected a Flow recording with a checkpoint and frames.");
        const recording = new Recording(read(JSON.stringify(data.checkpoint)), data.checkpointId);
        let latest = recording.checkpoint;
        for (const { label, journal } of data.frames) {
            if (typeof label !== "string" || journal?.transactions?.length !== 1)
                throw new Error("Expected one transaction per frame.");
            const text = JSON.stringify(journal);
            const { model } = recording.journal.replay(latest, recording.frames.length, text);
            validateDiagram(model);
            recording.frames.push({ label, text });
            latest = model;
            recording.extendBounds(model);
        }
        return { live: recording.journal.copyCheckpoint(latest, recording.frames.length), recording };
    }

    // Build the same Article review example as Flow, one real journal frame at a time.
    static example(spacing: number) {
        const live = example(spacing);
        const steps = live.steps.toArray(), arrows = live.arrows.toArray();
        live.arrows.clear();
        live.steps.clear();
        live.steps.add(steps[0]);
        const recording = new Recording(live);
        recording.attach(live);
        for (const [i, arrow] of arrows.entries()) {
            const step = steps[i + 1];
            if (step) live.steps.add(step);
            live.arrows.add(arrow);
            const label = step ? "Added " + step.name : "Connected " + arrow.from!.name + " → " + arrow.to!.name;
            recording.append(label, live);
        }
        recording.close();
        return { live, recording };
    }
}
