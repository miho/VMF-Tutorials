import type { Step } from "./diagram.js";
import type { Card, WorkSync } from "./sync.js";

const el = (id: string) => document.getElementById(id)!;
const dialog = () => el("comparison") as HTMLDialogElement;
const text = (value: string | null | undefined) => value === undefined ? "Missing" : value || "—";

function cell(parent: HTMLElement, value: string, style = "") {
    const node = document.createElement("span");
    node.textContent = node.title = value;
    node.className = style;
    parent.append(node);
    return node;
}

// Keep the full JSON selectable and highlight the matching entry in each array.
function showSnapshot(id: string, model: object, selected?: object) {
    const pre = el(id);
    const json = JSON.stringify(model, null, 2);
    pre.textContent = json;
    pre.scrollTop = 0;
    if (!selected) return;
    const entry = JSON.stringify(selected, null, 2).replaceAll("\n", "\n    ");
    const offset = json.indexOf(entry);
    if (offset < 0) return;
    const mark = document.createElement("mark");
    mark.textContent = entry;
    pre.replaceChildren(json.slice(0, offset), mark, json.slice(offset + entry.length));
    pre.scrollTop = mark.offsetTop - 14;
}

function visibleFields(work: WorkSync, key: string, step?: Step, card?: Card) {
    const fields = el("live-fields");
    fields.replaceChildren();
    const row = (left: string, a: string | null | undefined, right: string, b: string | null | undefined) => {
        const arrow = work.updated.get(key)?.get(left);
        const line = document.createElement("div");
        line.className = "mapping-line" + (a !== b ? " different" : arrow ? " propagated" : "");
        cell(line, left, "prop");
        cell(line, text(a), "value");
        cell(line, a !== b ? "≠" : arrow ?? "↔", "relation");
        cell(line, right, "prop");
        cell(line, text(b), "value");
        fields.append(line);
    };
    if (step || card) {
        row("Step.name", step?.name, "Card.title", card?.title);
        row("Step.owner", step?.owner, "Card.assignee", card?.assignee);
    } else cell(fields, "Select a diagram step or add one to see its matching card.", "explain");
}

export function showMapping(work: WorkSync, selected: Set<string | null>, select: (key:string) => void) {
    const steps = new Map([...work.editor.document.steps].map(s => [s.id!, s]));
    const cards = new Map([...work.board.cards].map(c => [c.key!, c]));
    const keys = new Set([...steps.keys(), ...cards.keys()]);
    const current = work.conflict?.key ?? [...selected][0] ?? work.changedKey ?? "";
    const count = [...keys].filter(k => steps.has(k) && cards.has(k)).length;
    el("pair-count").textContent = count + (count === 1 ? " pair" : " pairs");
    visibleFields(work, current, steps.get(current), cards.get(current));

    function pairs() {
        const list = el("pairs");
        list.replaceChildren();
        const header = document.createElement("div");
        header.className = "pair-row column-labels";
        for (const label of ["Shared ID", "Diagram step", "", "Task card"]) cell(header, label);
        list.append(header);
        for (const key of keys) {
            const step = steps.get(key), card = cards.get(key);
            const equal = !!step && !!card && step.name === card.title && step.owner === card.assignee;
            const row = document.createElement("button");
            row.className = "pair-row" + (current === key ? " current" : "") + (!equal ? " different" : "");
            row.disabled = !step;
            cell(row, key.slice(0,8), "short-key").title = key;
            const side = (title?: string | null, owner?: string | null) => {
                const span = document.createElement("span");
                cell(span, text(title), "value");
                cell(span, title === undefined ? "Waiting for sync" : owner || "Unassigned", "secondary");
                row.append(span);
            };
            side(step?.name, step?.owner);
            cell(row, equal ? "↔" : "≠", "relation");
            side(card?.title, card?.assignee);
            row.onclick = () => { dialog().close(); select(key); };
            list.append(row);
        }
        if (!keys.size) cell(list, "Add a step to create the first pair.", "explain");
    }

    function snapshots() {
        const pair = work.snapshots();
        const {steps, ...diagram} = pair.diagram;
        showSnapshot("step-json", { steps, ...diagram }, steps.find((s: {id:string}) => s.id === current));
        showSnapshot("card-json", pair.board, pair.board.cards.find((c: {key:string}) => c.key === current));
        el("download-diagram").onclick = () => el("save").click();
        el("download-board").onclick = () => {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(new Blob([JSON.stringify(pair.board, null, 2)], { type:"application/json" }));
            link.download = "Task board.json";
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        };
    }

    const tabs = ["pairs", "rules", "json"];
    function open(tab: string) {
        if (tab === "pairs") pairs();
        for (const name of tabs) {
            el(name+"-panel").hidden = tab !== name;
            el(name+"-tab").setAttribute("aria-pressed", String(name === tab));
        }
        if (!dialog().open) dialog().showModal();
        if (tab === "json") snapshots();
    }
    for (const name of tabs) el(name+"-tab").onclick = () => open(name);
    el("view-mapping").onclick = () => open("pairs");
    el("tab-json").onclick = () => open("json");
    el("close-comparison").onclick = () => dialog().close();
    dialog().onclose = () => {
        for (const id of ["pairs", "step-json", "card-json"]) el(id).replaceChildren();
        el("download-board").onclick = null;
    };
}
