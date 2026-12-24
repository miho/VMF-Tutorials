import { type SyncIssue } from "@mihosoft/vmf-sync";
import { connectModels } from "./mapping.js";
import { ModelSnapshot as DiagramJSON } from "./build/generated-src/vmf-main-typescript/flow/model.g.js";
import { Board, Card, ModelSnapshot as BoardJSON } from "./build/generated-src/vmf-main-typescript/planning/model.g.js";
import { type Session } from "./diagram.js";

export { Card };

type Fields = Map<string, { name: string | null, owner: string | null }>;

// A diagram step and a board card have different shapes and different lifetimes.
export class WorkSync {
    readonly board = new Board();
    readonly sync;
    readonly updated = new Map<string, Map<string, "→" | "←">>();
    readonly completed = new Set<string>();
    paused = false;
    applying = false;
    conflict?: SyncIssue;
    direction = "Diagram → Board";
    message = "";
    writes = 0;
    changedKey?: string;
    private pending = new Set<string>();
    private agreed: Fields;

    constructor(readonly editor: Session) {
        const { session, initial } = connectModels(editor.document, this.board, this.completed);
        this.sync = session;
        const n = this.board.cards.count;
        this.message = n ? `Created ${n} ${n === 1 ? "card" : "cards"} from the diagram. Try moving a card to another owner.`
                         : "Add a step to see its card appear here.";
        this.writes = initial.writes;
        this.agreed = this.stepFields();
    }

    private stepFields(): Fields {
        return new Map([...this.editor.document.steps].map(s => [s.id!, { name: s.name, owner: s.owner }]));
    }

    // A single flush can copy a name one way and an owner the other way.
    // Compare each side before the flush with the values VMF actually applied.
    private describe(steps: Fields, cards: Fields) {
        const changes: string[] = [];
        let toBoard = false, toDiagram = false;
        for (const [key, step] of this.agreed) {
            const card = cards.get(key);
            if (!card) {
                changes.push(`Created a card for “${step.name}”.`);
                this.changedKey = key;
                toBoard = true;
                continue;
            }
            const old = steps.get(key)!;
            const fields = new Map<string, "→" | "←">();
            for (const [field, target] of [["name", "Card.title"], ["owner", "Card.assignee"]] as const) {
                if (old[field] === card[field]) continue;
                const left = "Step." + field;
                const reverse = old[field] !== step[field];
                if (reverse) toDiagram = true;
                else toBoard = true;
                fields.set(left, reverse ? "←" : "→");
                const rule = reverse ? target+" → "+left : left+" → "+target;
                const before = reverse ? old[field] : card[field];
                changes.push(`${rule} · ${before || "—"} → ${step[field] || "—"}`);
            }
            if (fields.size) {
                this.updated.set(key, fields);
                this.changedKey = key;
            }
        }
        for (const [key, card] of cards) if (!this.agreed.has(key)) {
            changes.push(`Removed the card for “${card.name}”.`);
            toBoard = true;
        }
        this.direction = toBoard && toDiagram ? "Diagram ↔ Board" : toDiagram ? "Board → Diagram" : "Diagram → Board";
        if (changes.length === 1) return changes[0];
        return `Applied ${changes.length} changes across both models.`;
    }

    diagramEdited() {
        if (this.applying) return;
        this.pending.add("diagram");
        if (!this.paused) this.flush();
        else this.waiting();
    }

    editCard(card: Card, action: () => void) {
        // Commit locally before asking Sync to propagate the change to the diagram.
        this.board.vmfChanges.atomicEdit(action);
        if (card.done) this.completed.add(card.key!);
        else this.completed.delete(card.key!);
        this.pending.add("board");
        if (this.paused) this.waiting();
        else this.flush();
    }

    private waiting() {
        this.updated.clear();
        this.conflict = undefined;
        this.direction = "Changes pending";
        this.message = "Edit either side, then resume to compare the changes.";
        this.writes = 0;
    }

    toggle() {
        this.updated.clear();
        if (this.paused) this.flush();
        else {
            this.paused = true;
            this.direction = "Sync paused";
            this.message = "Rename the same step differently on each side, then resume.";
            this.writes = 0;
        }
    }

    private flush(repair?: () => void) {
        this.changedKey = undefined;
        this.updated.clear();
        const reverse = this.pending.has("board");
        const both = this.pending.size === 2;
        const apply = () => {
            repair?.();
            const steps = this.stepFields();
            const cards: Fields = new Map([...this.board.cards].map(c => [c.key!, { name: c.title, owner: c.assignee }]));
            const result = this.sync.flush();
            this.writes = result.writes;
            this.conflict = result.issues[0];
            this.paused = !result.ok;
            if (this.paused) return;
            this.agreed = this.stepFields();
            this.direction = "No transfer needed";
            this.message = result.writes ? this.describe(steps, cards)
                : both || !this.pending.size ? "Both models agree." : reverse ? "Completion stays on the board." : "Only the diagram changed.";
            this.pending.clear();
        };
        // Any writes back to the diagram belong to one normal undoable command.
        this.applying = true;
        try {
            if (reverse) this.editor.edit(apply);
            else apply();
        } finally { this.applying = false; }
    }

    // Withdraw only the rejected edit. VMF retries the remaining changes together.
    resolve(keep: "diagram" | "board") {
        const issue = this.conflict!, key = issue.key!, prior = this.agreed.get(key)!;
        const card = [...this.board.cards].find(c => c.key === key)!;
        const step = [...this.editor.document.steps].find(s => s.id === key);
        if (keep === "diagram") {
            if (issue.rule !== "assignment") card.title = prior.name;
            if (issue.rule !== "title") card.assignee = prior.owner;
            this.flush();
        } else if (step) {
            this.flush(() => {
                if (issue.rule === "title") step.name = prior.name;
                else step.owner = prior.owner;
            });
        }
    }

    snapshots() {
        return {
            diagram: JSON.parse(DiagramJSON.write(this.editor.document)),
            board: JSON.parse(BoardJSON.write(this.board))
        };
    }

    close() { this.sync.close(); }
}
