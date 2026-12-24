import type { EditBatch } from "@mihosoft/vmf-runtime";
import { type Arrow, diagram, type Diagram, example, type Item, kinds, link, type Point, type Port, read, Session, Step, step } from "./diagram.js";
import { badge, boxSelection, canvas, center, clearPreview, draw, fit, height, highlight, layout, name, pan,
         position, previewLink, previewStep, width, zoom } from "./graph.js";
import { icon } from "./icons.js";
import { inspect, row } from "./inspector.js";
import { WorkSync } from "./sync.js";
import { showBoard } from "./board.js";
import { Recording } from "./recording.js";
import { Timeline } from "./timeline.js";

// Each standalone lesson uses the same canvas and diagram commands.
declare const SYNC_DEMO: boolean;
declare const REPLAY_DEMO: boolean;

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const title = el("title") as HTMLInputElement;
const file = el("file") as HTMLInputElement;
const mobile = matchMedia("(max-width:950px)");
for (const node of document.querySelectorAll<HTMLElement>("[data-icon]"))
    node.insertAdjacentHTML("afterbegin", icon(node.dataset.icon!));

const theme = button("theme");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let preference: string | null = null;
function applyTheme() {
    const dark = preference ? preference === "dark" : systemDark.matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    theme.title = dark ? "Switch to light mode" : "Switch to dark mode";
    theme.setAttribute("aria-label", theme.title);
    theme.innerHTML = icon(dark ? "sun" : "moon");
}
theme.onclick = () => {
    preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme();
};
systemDark.onchange = applyTheme;
applyTheme();

const privacy = el("privacy") as HTMLDialogElement;
button("about-data").onclick = () => { timeline?.pause(); privacy.showModal(); };
button("close-privacy").onclick = () => privacy.close();

const spacing = !SYNC_DEMO && innerWidth < 570 ? 285 : 162;
const initial = REPLAY_DEMO ? Recording.example(spacing) : undefined;
let session = new Session(initial?.live ?? example(spacing), diagramEdited);
let work = SYNC_DEMO ? new WorkSync(session) : null;
let timeline = REPLAY_DEMO ? new Timeline(session.document, initial?.recording, showFrame) : null;
let liveSelection: Set<Item> | undefined;
let command = "";
let selection = new Set<Item>([session.document.steps.at(1)]);
let source: { step: Step, port: Port | null } | null = null;
let mode = "select";
let space = false;
let timer: number;
let saved = session.save();
const displayed = () => timeline?.preview?.model ?? session.document;
const steps = () => [...displayed().steps];
const edges = () => [...displayed().arrows];

function showFrame() {
    if (drag || source) cancel();
    if (timeline?.preview) {
        liveSelection ??= selection;
        const item = timeline.focus;
        selection = new Set(item ? [item] : []);
    } else {
        selection = liveSelection ?? selection;
        liveSelection = undefined;
    }
    refresh();
}

function notify(message: string) {
    const toast = el("toast");
    clearTimeout(timer);
    toast.textContent = message;
    toast.hidden = false;
    timer = window.setTimeout(() => toast.hidden = true, 3300);
}

function showPanel(id = "") {
    for (const panel of ["library", "inspector"]) el(panel).classList.toggle("show", panel === id);
}

function tool(next: string) {
    source = null;
    mode = next;
    clearLink();
    showTool();
}

function showTool() {
    const current = space ? "pan" : mode;
    for (const id of ["select", "pan", "connect"]) {
        canvas.classList.toggle(id, current === id);
        el(id).setAttribute("aria-pressed", String(current === id));
    }
    el("guide").textContent = timeline?.preview ? "Select to inspect · Hold Space to pan · Back to live to edit" :
        space ? "Drag to pan. Release Space to return to the previous tool." :
        current === "pan" ? "Drag to pan. Press V to select." :
        source ? "Choose a destination. Esc cancels." :
        current === "connect" ? "Choose a source and a destination. Esc cancels." :
        "Drag a port to connect · Drag a box to select · Hold Space to pan";
}

function select(item: Item | null, open = false) {
    selection = new Set(item ? [item] : []);
    if (open && mobile.matches) showPanel("inspector");
    refresh();
}

const modified = (e: MouseEvent) => e.shiftKey || e.ctrlKey || e.metaKey;

function pick(item: Item, additive: boolean) {
    if (!additive) return select(item, true);
    if (!selection.delete(item)) selection.add(item);
    refresh();
}

function controls() {
    button("undo").disabled = !!timeline?.preview || !session.history.canUndo;
    button("redo").disabled = !!timeline?.preview || !session.history.canRedo;
}

function showSelection(items: Step[], arrows: Arrow[], selected: ReadonlySet<Item>) {
    highlight(items, arrows, selected);
    el("totals").textContent = `${items.length} steps  ·  ${arrows.length} connections` +
        (selected.size > 1 ? `  ·  ${selected.size} selected` : "");
}

function diagramEdited(batch: EditBatch) {
    if (work?.applying) return;
    work?.diagramEdited();
    timeline?.capture(command, batch);
    refresh();
}

function refresh() {
    const model = displayed(), items = steps(), arrows = edges();
    const present = new Set<Item>([...items, ...arrows]);
    for (const item of selection) if (!present.has(item)) selection.delete(item);
    const selected = selection.size === 1 ? [...selection][0] : null;
    if (source && !items.includes(source.step)) tool("select");
    title.value = model.title ?? "";
    title.size = Math.min(28, Math.max(6, Math.ceil(title.value.length * .8)));
    button("delete").disabled = !selection.size || !!timeline?.preview;
    controls();
    el("count").textContent = String(items.length);
    el("outline").replaceChildren(...items.map(item => {
        const entry = row(name(item), badge(item.kind!), e => {
            if (source) connect(item);
            else if (item === selected && !modified(e)) rename(item);
            else pick(item, modified(e));
        });
        entry.title = "Select " + name(item);
        return entry;
    }));
    inspect(selection, arrows, session.edit, (item, e) => pick(item, modified(e)));
    if (timeline) {
        const preview = !!timeline.preview;
        document.body.classList.toggle("replaying", preview);
        title.readOnly = preview;
        for (const control of document.querySelectorAll<HTMLButtonElement>("#palette button,#fields input,#fields select,#connect,#save"))
            control.disabled = preview;
        if (preview && mode === "connect") tool("select");
        showTool();
    }
    const health = el("health"), invalid = new Set<Step>();
    const issues = model.validate();
    health.classList.toggle("invalid", !!issues.length);
    health.innerHTML = '<div class="valid">' + (issues.length ? icon("alert") + issues.length +
        (issues.length === 1 ? " validation issue" : " validation issues") : icon("check") + "Model valid") + "</div>";
    title.removeAttribute("aria-invalid");
    for (const issue of issues) {
        const [, collection, index, field] = issue.modelPath.split("/");
        const item = collection === "steps" ? items[+index] : arrows[+index];
        if (item instanceof Step) invalid.add(item);
        const focus = item ? "field-" + field : "title";
        if (!item || item === selected) el(focus)?.setAttribute("aria-invalid", "true");
        const label = field === "name" ? "Step names need 1–40 characters." :
            collection === "title" ? "Give the diagram a title." : issue.message;
        health.append(row(label, "", () => {
            select(item ?? null, true);
            el(focus)?.focus();
        }));
    }
    draw(items, arrows, invalid);
    showSelection(items, arrows, selection);
    if (SYNC_DEMO && work) showBoard(work, selection, refresh, key => {
        const step = items.find(s => s.id === key);
        if (step) selection = new Set([step]);
    });
}

function rename(item: Step) {
    select(item, true);
    if (!timeline?.preview) (el("field-name") as HTMLInputElement).select();
}

function clearLink() {
    el("preview").removeAttribute("d");
    canvas.querySelector(".port.target")?.classList.remove("target");
}

function insert(item: Item) {
    const previous = selection;
    selection = new Set([item]);
    try {
        session.add(item);
    } catch (error) {
        selection = previous;
        refresh();
        notify(error instanceof Error ? error.message : "Could not add this item.");
    }
}

function connect(target: Step, port: Port | null = null) {
    if (!source) {
        tool("connect");
        source = { step: target, port };
        select(target);
        showTool();
        return;
    }
    const { step: start, port: fromPort } = source;
    tool("select");
    if (start === target) return;
    const existing = edges().find(a => a.from === start && a.to === target);
    if (existing) {
        // Dragging a different pair of ports reroutes the same link, preserving its label.
        if ((fromPort && fromPort !== existing.fromPort) || (port && port !== existing.toPort)) {
            selection = new Set([existing]);
            session.document.vmfChanges.atomicEdit(() => {
                if (fromPort) existing.fromPort = fromPort;
                if (port) existing.toPort = port;
            });
        } else {
            select(existing);
            notify("Selected the existing connection.");
        }
        return;
    }
    const arrow = link(start, target, "", fromPort, port);
    insert(arrow);
}

const newName = (kind: string) => "New " + kind.toLowerCase();

function add(kind: string, point?: Point) {
    const p = point ?? center();
    let x = Math.round(p.x - width/2), y = Math.round(p.y - height/2);
    if (!point) {
        const occupied = steps();
        // Keep click-to-add visible even when the middle of the canvas is full.
        const offsets = [0, -1, 1, -2, 2];
        outer: for (const a of offsets) for (const b of offsets) {
            const u = x + a*(width+26), v = y + b*(height+24);
            if (occupied.every(s => Math.abs(s.x-u) > width || Math.abs(s.y-v) > height)) {
                x = u; y = v; break outer;
            }
        }
    }
    tool("select");
    showPanel();
    const item = step(kind, newName(kind), x, y);
    insert(item);
    if (!point) fit(steps());
}

type Action =
    | { type: "pan" | "connect" }
    | { type: "add", kind: string }
    | { type: "box", base: Set<Item>, link?: Item, preview?: Set<Item> }
    | { type: "move", item: Step, group: Set<Item>, preview?: Map<Step, Point> };
type Gesture = Action & {
    id: number, x: number, y: number, start: Point, moved: boolean, additive: boolean
};
let drag: Gesture | null = null;
const under = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY);
const portAt = (node: Element | null) => node?.closest<HTMLElement>("[data-port]")?.dataset.port as Port | undefined;
const stepAt = (node: Element | null) => {
    const hit = node?.closest<HTMLElement>("[data-step]");
    return hit ? steps()[Number(hit.dataset.step)] : undefined;
};

function begin(e: PointerEvent, action: Action) {
    // Capture on a stable element. The palette drawer closes during a touch drag.
    const host = action.type === "add" ? document.body : canvas;
    host.setPointerCapture(e.pointerId);
    drag = { ...action, id: e.pointerId, x: e.clientX, y: e.clientY, start: position(e),
             moved: false, additive: modified(e) };
}

for (const kind of kinds) {
    const addButton = document.createElement("button");
    addButton.innerHTML = badge(kind) + kind + icon("grip");
    addButton.title = "Drag " + kind + " to the canvas or click to add";
    addButton.onpointerdown = e => {
        if (!timeline?.preview && !e.button && e.isPrimary && !drag) begin(e, { type: "add", kind });
    };
    addButton.onclick = e => { if (!e.detail) add(kind); };
    el("palette").append(addButton);
}

canvas.onpointerdown = e => {
    if (drag || !e.isPrimary || e.button > 1) return;
    showPanel();
    // On touch, browsers can retarget a press in the middle of a small step to a nearby port.
    const target = under(e) ?? (e.target as Element);
    const item = stepAt(target);
    const arrow = target.closest<SVGGElement>("[data-arrow]");
    if (space || mode === "pan" || e.button === 1) {
        begin(e, { type: "pan" });
    } else if (timeline?.preview) {
        select(item ?? (arrow ? edges()[Number(arrow.dataset.arrow)] : null), !!item || !!arrow);
    } else if (item && (mode === "connect" || (!modified(e) && target.closest(".port")))) {
        const finishing = !!source;
        connect(item, portAt(target));
        if (!finishing) begin(e, { type: "connect" });
    } else if (item) {
        // Wait for release before treating a press on a selected step as a single click.
        const group = selection.has(item) ? selection : new Set<Item>(modified(e) ? selection : []).add(item);
        begin(e, { type: "move", item, group });
        showSelection(steps(), edges(), group);
    } else {
        tool("select");
        begin(e, { type: "box", base: modified(e) ? selection : new Set(),
                   link: arrow ? edges()[Number(arrow.dataset.arrow)] : undefined });
    }
};

function preview(e: PointerEvent) {
    if (!drag && !source) return;
    if (drag && drag.id !== e.pointerId) return;
    const p = position(e);
    if (source && !space && drag?.type !== "pan") {
        const hit = under(e), target = stepAt(hit);
        clearLink();
        if (target && target !== source.step) {
            hit?.closest(".port")?.classList.add("target");
            previewLink(source.step, source.port, target, portAt(hit) ?? null);
        } else if (!target && canvas.contains(hit)) {
            previewLink(source.step, source.port, p, null);
        }
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 3) return;
    drag.moved = true;
    if (drag.type === "pan") {
        canvas.classList.add("dragging");
        pan(dx, dy);
        drag.x = e.clientX;
        drag.y = e.clientY;
    } else if (drag.type === "move") {
        canvas.classList.add("dragging");
        const x = Math.round(p.x - drag.start.x), y = Math.round(p.y - drag.start.y);
        drag.preview = new Map();
        for (const step of drag.group) {
            if (step instanceof Step) drag.preview.set(step, { x: step.x + x, y: step.y + y });
        }
        layout(steps(), edges(), drag.preview);
    } else if (drag.type === "box") {
        canvas.classList.add("selecting");
        const items = steps();
        drag.preview = boxSelection(drag.start, p, items, drag.base);
        showSelection(items, edges(), drag.preview);
    } else if (drag.type === "add") {
        showPanel();
        previewStep(drag.kind, newName(drag.kind), e, canvas.contains(under(e)));
    }
}

window.addEventListener("pointermove", preview);
window.addEventListener("pointerup", e => {
    if (!drag || drag.id !== e.pointerId) return;
    preview(e);
    const d = drag;
    drag = null;
    clearPreview();
    if (d.type === "move") {
        if (d.preview) {
            selection = d.group;
            const end = d.preview.get(d.item)!;
            if (end.x === d.item.x && end.y === d.item.y) refresh();
            else session.move(d.preview);
        } else pick(d.item, d.additive);
    } else if (d.type === "box") {
        if (d.preview) {
            selection = d.preview;
            refresh();
        } else if (d.link) pick(d.link, d.additive);
        else if (!d.additive) select(null);
    } else if (d.type === "add") {
        if (!d.moved) add(d.kind);
        else if (canvas.contains(under(e))) add(d.kind, position(e));
    } else if (d.type === "connect" && d.moved) {
        const hit = under(e), target = stepAt(hit);
        if (target) connect(target, portAt(hit));
        else tool("select");
    }
});

function cancel() {
    const active = drag;
    drag = null;
    if (active) {
        const host = active.type === "add" ? document.body : canvas;
        if (host.hasPointerCapture(active.id)) host.releasePointerCapture(active.id);
        clearPreview();
        layout(steps(), edges());
        showSelection(steps(), edges(), selection);
    }
    showPanel();
    tool("select");
}
for (const event of ["pointercancel", "lostpointercapture"] as const) {
    window.addEventListener(event, e => { if (drag?.id === e.pointerId) cancel(); });
}
window.addEventListener("blur", () => {
    space = false;
    if (drag) cancel();
    else showTool();
});
canvas.onwheel = e => {
    e.preventDefault();
    if (!drag) zoom(Math.exp(-e.deltaY * .0014), position(e));
};
canvas.onkeydown = e => {
    const item = stepAt(e.target as Element);
    if (e.key === "Enter" && item) {
        if (mode === "connect") connect(item);
        else if (e.ctrlKey || e.metaKey || e.shiftKey) pick(item, true);
        else rename(item);
    }
};
title.onchange = () => session.edit(() => { session.document.title = title.value.trim(); });
title.onkeydown = e => {
    if (e.key === "Escape") title.value = session.document.title ?? "";
    if (["Enter","Escape"].includes(e.key)) title.blur();
};
for (const id of ["select", "pan", "connect"]) button(id).onclick = () => tool(id);
button("fit").onclick = () => fit(steps());
button("minus").onclick = () => zoom(1/1.2);
button("plus").onclick = () => zoom(1.2);
button("scale").onclick = () => zoom(0);
button("add").onclick = () => showPanel("library");
button("inspect").onclick = () => showPanel("inspector");
button("delete").onclick = () => {
    cancel();
    if (selection.size) session.remove(selection);
};
for (const action of ["undo", "redo"] as const) {
    button(action).onclick = () => {
        cancel();
        command = action;
        try { session.history[action](); }
        finally { command = ""; controls(); }
    };
}
button("save").onclick = () => {
    const json = session.save();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    link.download = (session.document.title || "Diagram").replace(/[^\p{L}\p{N}\-_. ]/gu, "_") + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    saved = json;
    notify("Diagram saved as JSON.");
};
function replaceDocument(model: Diagram, recording?: Recording) {
    const changed = timeline ? timeline.unsaved : session.save() !== saved || work?.completed.size || work?.paused;
    if (changed && !confirm(work ? "Replace the diagram and rebuild the board? Unsaved edits and checkmarks will be lost."
                                 : timeline ? "Replace the diagram and recording? Unsaved frames will be lost."
                                 : "Replace this diagram and discard unsaved changes?")) return false;
    const nextTimeline = REPLAY_DEMO ? new Timeline(model, recording, showFrame) : null;
    const next = new Session(model, diagramEdited);
    const nextWork = SYNC_DEMO ? new WorkSync(next) : null;
    const json = next.save();
    cancel();
    work?.close();
    timeline?.close();
    timeline = nextTimeline;
    liveSelection = undefined;
    session.close();
    session = next;
    work = nextWork;
    saved = json;
    select(steps()[0] ?? null);
    fit(steps());
    return true;
}

button("new").onclick = () => {
    if (replaceDocument(diagram("Untitled diagram"))) {
        title.select();
        notify("Add a step to start your diagram.");
    }
};
button("open").onclick = () => { timeline?.pause(); file.click(); };
file.onchange = async () => {
    const input = file.files?.[0];
    file.value = "";
    if (!input) return;
    try {
        if (input.size > 2_000_000) throw Error("The file is larger than 2 MB.");
        const text = await input.text();
        const { live, recording } = REPLAY_DEMO ? Recording.open(text) : { live: read(text), recording: undefined };
        if (replaceDocument(live, recording)) notify("Opened " + input.name);
    } catch (error) {
        notify("Could not open diagram. " + (error as Error).message.slice(0, 100));
    }
};

window.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;
    const cmd = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (key === "escape" && drag) { cancel(); return; }
    if (drag) return;
    if (cmd && key === "s") {
        e.preventDefault();
        (document.activeElement as HTMLElement)?.blur();
        button("save").click();
        return;
    }
    if ((e.target as Element).matches("input,select")) return;
    if (e.code === "Space" && (e.target as Element).closest("#timeline button")) return;
    if (key === "escape") { cancel(); return; }
    if (e.code === "Space" && !cmd && !e.altKey) {
        e.preventDefault();
        space = true;
        clearLink();
        showTool();
        return;
    }
    if (cmd) {
        if (key === "a") {
            e.preventDefault();
            tool("select");
            selection = new Set(steps());
            refresh();
        } else if (key === "z" || key === "y") {
            e.preventDefault();
            button(key === "y" || e.shiftKey ? "redo" : "undo").click();
        }
    } else if (key === "delete" || key === "backspace") button("delete").click();
    else if (["v", "h", "c", "f"].includes(key)) button(({v:"select",h:"pan",c:"connect",f:"fit"} as Record<string,string>)[key]).click();
});

window.addEventListener("keyup", e => {
    if (e.code !== "Space" || !space) return;
    space = false;
    showTool();
});

tool("select");
refresh();
fit(steps());
new ResizeObserver(() => timeline?.preview ? timeline.resize() : fit(steps())).observe(canvas);
