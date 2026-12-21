import { Arrow, type Item, type Point, ports, Step } from "./diagram.js";
import { icon } from "./icons.js";
import { height, Router, width } from "./routing.js";

export { width, height };
export const canvas = document.querySelector<HTMLElement>("#canvas")!;
const world = document.querySelector<HTMLElement>("#world")!;
const nodes = document.querySelector<HTMLElement>("#nodes")!;
const paths = document.querySelector<SVGGElement>("#paths")!;
const marquee = document.querySelector<HTMLElement>("#marquee")!;
const ghost = document.querySelector<HTMLElement>("#ghost")!;
const preview = document.querySelector<SVGPathElement>("#preview")!;
let router: Router;
const placement = { x: 0, y: 0, zoom: 1 };

export function position(e: PointerEvent | WheelEvent): Point {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left - placement.x) / placement.zoom,
             y: (e.clientY - rect.top - placement.y) / placement.zoom };
}

export function center(): Point {
    return { x: (canvas.clientWidth / 2 - placement.x) / placement.zoom,
             y: (canvas.clientHeight / 2 - placement.y) / placement.zoom };
}

export function pan(x: number, y: number) {
    placement.x += x;
    placement.y += y;
    const p = placement;
    world.classList.toggle("compact", p.zoom < .73);
    world.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.zoom})`;
    canvas.style.backgroundPosition = `${p.x}px ${p.y}px`;
    document.getElementById("scale")!.textContent = Math.round(p.zoom * 100) + "%";
}

export function zoom(factor: number, at = center()) {
    const old = placement.zoom;
    placement.zoom = factor ? Math.min(2.5, Math.max(.18, old * factor)) : 1;
    pan(at.x * (old - placement.zoom), at.y * (old - placement.zoom));
}

export function saveViewport() {
    const saved = { ...placement };
    return () => { Object.assign(placement, saved); pan(0, 0); };
}

export function fit(steps: Point[]) {
    const xs = steps.map(s => s.x), ys = steps.map(s => s.y);
    const left = steps.length ? Math.min(...xs) : 0, top = steps.length ? Math.min(...ys) : 0;
    const w = steps.length ? Math.max(...xs) + width - left : width;
    const h = steps.length ? Math.max(...ys) + height - top : height;
    const { clientWidth: cw, clientHeight: ch } = canvas;
    const controls = ch < 360 && innerWidth <= 650 ? 112 : 150;
    const z = placement.zoom = Math.max(.05, Math.min(1.16, (cw - (cw < 550 ? 32 : 74)) / w, (ch - controls) / h));
    placement.x = (cw - w * z) / 2 - left * z;
    placement.y = (ch - h * z) / 2 - top * z;
    pan(0, 0);
}

export function badge(kind: string) {
    return `<span class="type" data-kind="${kind}">${icon(kind)}</span>`;
}

export function name(s: Step) { return s.name || "Untitled step"; }

function card(node: HTMLElement, kind: string, title: string, owner?: string | null) {
    node.dataset.kind = kind;
    node.innerHTML = badge(kind) + '<div class="copy"><strong></strong><small></small></div>' +
        ports.map(p => `<i class="port ${p}" data-port="${p}" title="Drag or click to connect"></i>`).join("");
    node.querySelector("strong")!.textContent = title;
    const detail = node.querySelector("small")!;
    detail.textContent = [kind, owner].filter(Boolean).join(" · ");
    detail.dataset.owner = owner || "Unassigned";
}

// The palette preview follows the pointer across the sidebar and the canvas.
export function previewStep(kind: string, title: string, e: PointerEvent, overCanvas: boolean) {
    if (ghost.hidden) {
        card(ghost, kind, title);
        ghost.hidden = false;
        document.body.classList.add("placing");
    }
    ghost.classList.toggle("outside", !overCanvas);
    ghost.parentElement!.classList.toggle("compact", placement.zoom < .73);
    ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%) scale(${placement.zoom})`;
}

// Both corners are in diagram coordinates, even after zooming or panning.
export function boxSelection(start: Point, end: Point, steps: Step[], previous: ReadonlySet<Item>) {
    const left = Math.min(start.x, end.x), right = Math.max(start.x, end.x);
    const top = Math.min(start.y, end.y), bottom = Math.max(start.y, end.y);
    marquee.hidden = false;
    Object.assign(marquee.style, {
        left: left + "px", top: top + "px", width: right - left + "px", height: bottom - top + "px",
        borderWidth: 1 / placement.zoom + "px"
    });
    const result = new Set(previous);
    for (const step of steps) {
        if (step.x <= right && step.x + width >= left && step.y <= bottom && step.y + height >= top)
            result.add(step);
    }
    return result;
}

export function clearPreview() {
    ghost.hidden = marquee.hidden = true;
    document.body.classList.remove("placing");
    canvas.classList.remove("dragging", "selecting");
}

export function previewLink(from: Step, fromPort: string | null, to: Point, toPort: string | null) {
    preview.setAttribute("d", router.route(from, fromPort, to, toPort, true).path);
}

export function highlight(steps: Step[], arrows: Arrow[], selected: ReadonlySet<Item>) {
    const outline = document.getElementById("outline")!;
    steps.forEach((s, i) => {
        for (const element of [nodes.children[i], outline.children[i]]) {
            const active = selected.has(s);
            if (element.getAttribute("aria-pressed") === String(active)) continue;
            element.classList.toggle("selected", active);
            element.setAttribute("aria-pressed", String(active));
        }
    });
    arrows.forEach((a, i) => paths.children[i].classList.toggle("selected", selected.has(a)));
}

export function draw(steps: Step[], arrows: Arrow[], invalid: Set<Step>) {
    nodes.replaceChildren();
    paths.replaceChildren();
    steps.forEach((s, i) => {
        const node = document.createElement("div");
        node.className = "node card" + (invalid.has(s) ? " invalid" : "");
        node.dataset.step = String(i);
        node.tabIndex = 0;
        node.setAttribute("role", "button");
        node.setAttribute("aria-label", name(s));
        node.title = name(s);
        card(node, s.kind!, name(s), s.owner);
        nodes.append(node);
    });
    arrows.forEach((a, i) => {
        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        group.dataset.arrow = String(i);
        group.innerHTML = '<path class="route"/><path class="hit"/><text/>';
        group.querySelector("text")!.textContent = a.label;
        paths.append(group);
    });
    layout(steps, arrows);
}

// During a drag, only the view moves. Pointer release makes one VMF edit.
export function layout(steps: Step[], arrows: Arrow[], preview?: ReadonlyMap<Step, Point>) {
    const point = (s: Step) => preview?.get(s) ?? s;
    steps.forEach((s, i) => {
        const p = point(s);
        (nodes.children[i] as HTMLElement).style.transform = `translate(${p.x}px,${p.y}px)`;
    });
    router = new Router(steps.map(point));
    arrows.forEach((a, i) => {
        const group = paths.children[i];
        const { path, label } = router.route(point(a.from!), a.fromPort, point(a.to!), a.toPort);
        for (const line of group.querySelectorAll("path")) line.setAttribute("d", path);
        const text = group.querySelector("text")!;
        text.setAttribute("x", String(label.x));
        text.setAttribute("y", String(label.y));
    });
}
