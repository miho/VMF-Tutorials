import { Arrow, Diagram, example, type Item, kinds, link, type Point, read, Session, Step, step } from "./diagram.js";
import { badge, canvas, center, draw, fit, height, layout, name, pan, position, width, zoom } from "./graph.js";
import { icon } from "./icons.js";
import { inspect, row } from "./inspector.js";

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const title = el("title") as HTMLInputElement;
const file = el("file") as HTMLInputElement;
const mobile = matchMedia("(max-width:950px)");
for (const node of document.querySelectorAll<HTMLElement>("[data-icon]"))
    node.insertAdjacentHTML("afterbegin", icon(node.dataset.icon!));

let session = new Session(example(innerWidth < 570 ? 285 : 162), refresh);
let selected: Item | null = session.document.steps.at(1);
let source: Step | null = null;
let mode = "select";
let timer: number;
let saved = session.save();
const steps = () => [...session.document.steps];
const edges = () => [...session.document.arrows];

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
    el("preview").removeAttribute("d");
    canvas.className = next;
    for (const id of ["select", "pan", "connect"]) el(id).setAttribute("aria-pressed", String(next === id));
    el("guide").textContent = next === "connect" ? "Choose a source and a destination. Esc cancels." :
        next === "pan" ? "Drag to pan. Press V to select." : "Drag a step to move it. Drag a port to connect.";
}

function select(item: Item | null, open = false) {
    selected = item;
    if (open && mobile.matches) showPanel("inspector");
    refresh();
}

function controls() {
    button("undo").disabled = !session.history.canUndo;
    button("redo").disabled = !session.history.canRedo;
}

function refresh() {
    const model = session.document, items = steps(), arrows = edges();
    if (selected instanceof Step ? !items.includes(selected) : selected && !arrows.includes(selected)) selected = null;
    if (source && !items.includes(source)) tool("select");
    title.value = model.title ?? "";
    title.size = Math.min(28, Math.max(6, Math.ceil(title.value.length * .8)));
    document.title = (model.title || "Untitled") + " · VMF Flow";
    button("delete").disabled = !selected;
    controls();
    el("totals").textContent = `${items.length} steps  ·  ${arrows.length} connections`;
    el("count").textContent = String(items.length);
    el("outline").replaceChildren(...items.map(item => {
        const entry = row(name(item), badge(item), () => {
            if (source) connect(item);
            else if (item === selected) rename(item);
            else select(item, true);
        });
        entry.classList.toggle("selected", item === selected);
        entry.title = "Select " + name(item);
        return entry;
    }));
    inspect(selected, arrows, session.edit, item => select(item, true));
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
    draw(items, arrows, selected, invalid);
}

function rename(item: Step) {
    select(item, true);
    (el("field-name") as HTMLInputElement).select();
}

function connect(target: Step) {
    if (!source) {
        tool("connect");
        source = target;
        select(source);
        el("guide").textContent = "Choose a destination. Esc cancels.";
        return;
    }
    const start = source;
    tool("select");
    if (start === target) return;
    const existing = edges().find(a => a.from === start && a.to === target);
    if (existing) { select(existing); notify("These steps are already connected."); return; }
    const arrow = link(start, target);
    selected = arrow;
    session.edit(() => session.document.arrows.add(arrow));
}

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
    const item = step(kind, "New " + kind.toLowerCase(), x, y);
    selected = item;
    session.edit(() => session.document.steps.add(item));
    if (!point) fit(steps());
}

type Gesture = { id: number, x: number, y: number, start: Point, type: string, step?: Step,
                 next?: Point, kind?: string, moved?: boolean };
let drag: Gesture | null = null;
const under = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY);
const stepAt = (node: Element | null) => {
    const hit = node?.closest<HTMLElement>("[data-step]");
    return hit ? steps()[Number(hit.dataset.step)] : undefined;
};

for (const kind of kinds) {
    const addButton = document.createElement("button");
    addButton.innerHTML = `<span class="type" data-kind="${kind}">${icon(kind)}</span>${kind}${icon("grip")}`;
    addButton.title = "Add " + kind;
    addButton.onpointerdown = e => {
        if (e.button || !e.isPrimary) return;
        addButton.setPointerCapture(e.pointerId);
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position(e), type: "add", kind };
    };
    addButton.onclick = e => { if (!e.detail) add(kind); };
    el("palette").append(addButton);
}

canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button > 1) return;
    showPanel();
    const target = e.target as Element;
    const item = stepAt(target);
    const arrow = target.closest<SVGGElement>("[data-arrow]");
    let type = "pan";
    if (mode !== "pan" && !e.button) {
        if (item && (mode === "connect" || target.closest(".port"))) {
            if (source) { connect(item); return; }
            connect(item);
            type = "connect";
        } else if (item) {
            select(item);
            type = "move";
        } else if (arrow) {
            select(edges()[Number(arrow.dataset.arrow)], true);
            return;
        } else {
            tool("select");
            select(null);
        }
    }
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position(e), step: item, type };
};

window.addEventListener("pointermove", e => {
    if (drag && drag.id !== e.pointerId) return;
    const p = position(e);
    if (source) el("preview").setAttribute("d", `M${source.x+width/2} ${source.y+height/2}L${p.x} ${p.y}`);
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 3) return;
    drag.moved = true;
    if (drag.type === "pan") {
        pan(dx, dy);
        drag.x = e.clientX;
        drag.y = e.clientY;
    } else if (drag.type === "move") {
        canvas.classList.add("dragging");
        drag.next = { x: Math.round(drag.step!.x + p.x - drag.start.x), y: Math.round(drag.step!.y + p.y - drag.start.y) };
        layout(steps(), edges(), drag.step, drag.next);
    } else if (drag.type === "add") {
        canvas.style.cursor = "copy";
    }
});

window.addEventListener("pointerup", e => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    canvas.classList.remove("dragging");
    canvas.style.cursor = "";
    if (d.type === "move" && d.next) session.move(d.step!, d.next);
    else if (d.type === "add") {
        if (!d.moved) add(d.kind!);
        else if (canvas.contains(under(e))) add(d.kind!, position(e));
    } else if (d.type === "connect" && d.moved) {
        const target = stepAt(under(e));
        if (target) connect(target);
        else tool("select");
    } else if (d.type === "move" && mobile.matches) showPanel("inspector");
});

function cancel() {
    drag = null;
    canvas.style.cursor = "";
    showPanel();
    tool("select");
    layout(steps(), edges());
}
window.addEventListener("pointercancel", cancel);
canvas.onwheel = e => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * .0014), position(e));
};
canvas.onkeydown = e => {
    const item = stepAt(e.target as Element);
    if (e.key === "Enter" && item) {
        if (mode === "connect") connect(item);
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
    if (selected) session.remove(selected);
};
button("undo").onclick = () => { cancel(); session.history.undo(); controls(); };
button("redo").onclick = () => { cancel(); session.history.redo(); controls(); };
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
function replaceDocument(model: Diagram) {
    if (session.save() !== saved && !confirm("Replace this diagram and discard unsaved changes?")) return false;
    const next = new Session(model, refresh);
    const json = next.save();
    cancel();
    session.close();
    session = next;
    saved = json;
    select(steps()[0] ?? null);
    fit(steps());
    return true;
}

button("new").onclick = () => {
    const model = Object.assign(new Diagram(), { title: "Untitled diagram" });
    if (replaceDocument(model)) {
        title.select();
        notify("Add a step to start your diagram.");
    }
};
button("open").onclick = () => file.click();
file.onchange = async () => {
    const input = file.files?.[0];
    file.value = "";
    if (!input) return;
    try {
        if (input.size > 2_000_000) throw Error("The file is larger than 2 MB.");
        const model = read(await input.text());
        if (replaceDocument(model)) notify("Opened " + input.name);
    } catch (error) {
        notify("Could not open diagram. " + (error as Error).message.slice(0, 100));
    }
};

window.addEventListener("keydown", e => {
    const cmd = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (cmd && key === "s") {
        e.preventDefault();
        (document.activeElement as HTMLElement)?.blur();
        button("save").click();
        return;
    }
    if ((e.target as Element).matches("input,select")) return;
    if (key === "escape") { cancel(); return; }
    if (cmd) {
        if (key === "z" || key === "y") {
            e.preventDefault();
            button(key === "y" || e.shiftKey ? "redo" : "undo").click();
        }
    } else if (key === "delete" || key === "backspace") button("delete").click();
    else if (["v", "h", "c", "f"].includes(key)) button(({v:"select",h:"pan",c:"connect",f:"fit"} as Record<string,string>)[key]).click();
});

tool("select");
refresh();
fit(steps());
new ResizeObserver(() => fit(steps())).observe(canvas);
