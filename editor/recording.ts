import { ChangeRecorder, deepCopy, Journal, type ModelChange } from "@mihosoft/vmf-runtime";
import { Arrow, Diagram, example, type Point, read, Step, validateDiagram } from "./diagram.js";
import { ModelSnapshot } from "./build/generated-src/vmf-main-typescript/flow/model.g.js";

// Flow has one diagram and at most one connection per directed pair of steps.
// Ports and labels can change without changing the identity of a connection.
function idOf(item: object) {
    if (item instanceof Step) return "step/" + item.id;
    if (item instanceof Arrow) return "arrow/" + JSON.stringify([item.from!.id, item.to!.id]);
    return "diagram";
}

function copyArrow(arrow: Arrow, diagram: Diagram) {
    const find = (item: Step | null) => [...diagram.steps].find(s => s.id === item?.id)!;
    return Object.assign(new Arrow(), {
        from: find(arrow.from), to: find(arrow.to), label: arrow.label,
        fromPort: arrow.fromPort, toPort: arrow.toPort
    });
}

// A TypeScript journal edits a private working copy. Translate only the three
// mutations the diagram editor makes. References always point into that copy.
function apply(working: Diagram, change: ModelChange) {
    const { source, property, kind, indices, values } = change;
    if (kind === "set") {
        const owner = source instanceof Diagram ? working :
            [...working.steps, ...working.arrows].find(item => idOf(item) === idOf(source))!;
        Reflect.set(owner, property, change.newValue);
    } else if (kind === "remove") {
        const list = property === "steps" ? working.steps : working.arrows;
        list.removeAt(indices![0]);
    } else if (kind === "add") {
        const item = values![0];
        if (item instanceof Step) working.steps.insert(indices![0], deepCopy(item, ModelSnapshot.registry));
        else working.arrows.insert(indices![0], copyArrow(item as Arrow, working));
    } else throw new Error("Unsupported diagram edit.");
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
    private latest: Diagram;
    private recorder?: ChangeRecorder;

    constructor(base: Diagram, checkpointId: string = crypto.randomUUID()) {
        this.journal = new Journal<Diagram>(ModelSnapshot.registry, "flow", 1, checkpointId, { idOf });
        this.checkpoint = this.latest = this.journal.copyCheckpoint(base, 0);
        this.extendBounds();
    }

    // Fit once across the whole recording, including steps deleted before saving.
    private extendBounds() {
        for (const { x, y } of this.latest.steps) {
            if (!this.bounds.length) this.bounds.push({ x, y }, { x, y });
            const [low, high] = this.bounds;
            low.x = Math.min(low.x, x);
            low.y = Math.min(low.y, y);
            high.x = Math.max(high.x, x);
            high.y = Math.max(high.y, y);
        }
    }

    private append(label: string, edit: (copy: Diagram) => void) {
        const frame = this.journal.recordFrameWithResult(this.latest, this.frames.length, edit);
        if (frame.sequence === this.frames.length) return;
        this.frames.push({ label, text: frame.text });
        this.latest = frame.model;
        this.extendBounds();
    }

    // Undo and redo move the live cursor, but both are new actions in the recording.
    attach(live: Diagram) { this.recorder = ChangeRecorder.open(live); }
    close() { this.recorder?.close(); }
    capture(command: string, live: Diagram) {
        const changes = this.recorder!.publishTransaction().changes;
        this.recorder!.clear();
        if (!changes.length) return;
        const prefix = command === "undo" ? "Undo · " : command === "redo" ? "Redo · " : "";
        this.append(prefix + describe(changes, command === "undo"), copy => changes.forEach(c => apply(copy, c)));
        if (!this.journal.sameState(this.latest, live)) throw new Error("Recording differs from the live diagram.");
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
        for (const { label, journal } of data.frames) {
            if (typeof label !== "string" || journal?.transactions?.length !== 1)
                throw new Error("Expected one transaction per frame.");
            const text = JSON.stringify(journal);
            const { model } = recording.journal.replay(recording.latest, recording.frames.length, text);
            validateDiagram(model);
            recording.frames.push({ label, text });
            recording.latest = model;
            recording.extendBounds();
        }
        return { live: recording.journal.copyCheckpoint(recording.latest, recording.frames.length), recording };
    }

    // Build the same Article review example as Flow, one real journal frame at a time.
    static example(spacing: number) {
        const live = example(spacing);
        const base = Object.assign(new Diagram(), { title: live.title });
        base.steps.add(deepCopy(live.steps.at(0), ModelSnapshot.registry));
        const recording = new Recording(base);
        const steps = live.steps.toArray();
        for (const [i, arrow] of live.arrows.toArray().entries()) {
            const step = steps[i + 1];
            const label = step ? "Added " + step.name : "Connected " + arrow.from!.name + " → " + arrow.to!.name;
            recording.append(label, copy => {
                if (step) copy.steps.add(deepCopy(step, ModelSnapshot.registry));
                copy.arrows.add(copyArrow(arrow, copy));
            });
        }
        return { live, recording };
    }
}
