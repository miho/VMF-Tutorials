import { UndoHistory, type EditBatch } from "@mihosoft/vmf-runtime";
import { Arrow, Diagram, ModelSnapshot, Step } from "./build/generated-src/vmf-main-typescript/flow/model.g.js";

export { Arrow, Diagram, Step };
export const kinds = ["Start", "Task", "Decision", "End"];
export const ports = ["n", "e", "s", "w"] as const;
export type Port = typeof ports[number];
export type Item = Step | Arrow;
export type Point = { x: number, y: number };

export function diagram(title: string) {
    return Object.assign(new Diagram(), { id: crypto.randomUUID(), title });
}

export function step(kind: string, name: string, x: number, y: number, owner = "") {
    return Object.assign(new Step(), { id: crypto.randomUUID(), kind, name, x, y, owner });
}

export function link(from: Step, to: Step, label = "", fromPort: Port | null = null, toPort: Port | null = null) {
    return Object.assign(new Arrow(), { id: crypto.randomUUID(), from, to, label, fromPort, toPort });
}

export function example(spacing = 162) {
    const model = diagram("Article review");
    const draft = step("Start", "Draft ready", 280, 0, "Writer");
    const review = step("Task", "Review article", 280, spacing, "Editor");
    const decision = step("Decision", "Approved?", 280, 2 * spacing, "Editor");
    const revise = step("Task", "Revise draft", 0, 2 * spacing, "Writer");
    const done = step("End", "Published", 560, 2 * spacing, "Publisher");
    for (const item of [draft, review, decision, revise, done]) model.steps.add(item);
    for (const arrow of [link(draft, review), link(review, decision), link(decision, revise, "No"),
            link(decision, done, "Yes"), link(revise, review)]) model.arrows.add(arrow);
    return model;
}

// The diagram owns the undo history. Its views refresh at the same edit boundary.
export class Session {
    readonly history;
    private readonly unsubscribe;

    constructor(readonly document: Diagram, refresh: (batch: EditBatch) => void) {
        this.history = UndoHistory.open(document, 100);
        this.unsubscribe = document.vmfChanges.afterEdit(refresh);
    }

    // A standalone write is undoable, but only an explicit edit requests a completion batch.
    edit = (action: () => void) => this.document.vmfChanges.edit(action);

    // Check the new item without blocking unrelated work on an unfinished draft.
    add(item: Item) {
        this.document.vmfChanges.atomicEdit(() => {
            if (item instanceof Step) this.document.steps.add(item);
            else this.document.arrows.add(item);
            item.requireValid();
            validateDiagram(this.document);
        });
    }

    move(positions: ReadonlyMap<Step, Point>) {
        this.edit(() => {
            for (const [step, point] of positions) {
                step.x = point.x;
                step.y = point.y;
            }
        });
    }

    remove(selection: ReadonlySet<Item>) {
        const { arrows, steps } = this.document;
        this.document.vmfChanges.atomicEdit(() => {
            // Visit each link once, even when both ends and the link are selected.
            for (const edge of [...arrows]) {
                if (selection.has(edge) || selection.has(edge.from!) || selection.has(edge.to!))
                    arrows.remove(edge);
            }
            for (const item of selection) if (item instanceof Step) steps.remove(item);
            validateDiagram(this.document);
        });
    }

    close() {
        this.unsubscribe();
        this.history.close();
    }

    save() { return ModelSnapshot.write(this.document); }
}

// Read and check an independent graph before replacing the current session.
export function read(text: string) {
    const model = ModelSnapshot.read(text, Diagram);
    // Older diagram exports only assigned IDs to steps.
    if (model.id == null) {
        model.id = crypto.randomUUID();
        for (const arrow of model.arrows) arrow.id ??= crypto.randomUUID();
    }
    return validateDiagram(model);
}

export function validateDiagram(data: Diagram) {
    if (!data.id?.trim()) throw new Error("Missing diagram ID.");
    if (data.title == null || data.steps.count > 500 || data.arrows.count > 2000)
        throw new Error("Expected a diagram with a title and at most 500 steps and 2,000 connections.");
    const steps = new Set(data.steps);
    for (const item of steps) {
        if (!item.id?.trim() || !kinds.includes(item.kind ?? "") || item.name == null)
            throw new Error("A step is missing its ID, name or type.");
    }
    for (const arrow of data.arrows) {
        if (!arrow.id?.trim()) throw new Error("Missing connection ID.");
        if (!arrow.from || !arrow.to || !steps.has(arrow.from) || !steps.has(arrow.to))
            throw new Error("A connection points outside this diagram.");
        for (const side of [arrow.fromPort, arrow.toPort]) {
            if (side != null && !ports.some(port => side === port))
                throw new Error("A connection refers to an unknown port.");
        }
    }
    return data;
}
