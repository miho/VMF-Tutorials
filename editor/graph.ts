import { Arrow, type Item, type Point, Step } from "./diagram.js";
import { icon } from "./icons.js";

export const width = 192, height = 80;
export const canvas = document.querySelector<HTMLElement>("#canvas")!;
const world = document.querySelector<HTMLElement>("#world")!;
const nodes = document.querySelector<HTMLElement>("#nodes")!;
const paths = document.querySelector<SVGGElement>("#paths")!;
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

export function fit(steps: Step[]) {
    const xs = steps.map(s => s.x), ys = steps.map(s => s.y);
    const left = steps.length ? Math.min(...xs) : 0, top = steps.length ? Math.min(...ys) : 0;
    const w = steps.length ? Math.max(...xs) + width - left : width;
    const h = steps.length ? Math.max(...ys) + height - top : height;
    const { clientWidth: cw, clientHeight: ch } = canvas;
    const z = placement.zoom = Math.max(.05, Math.min(1.16, (cw - (cw < 550 ? 32 : 74)) / w, (ch - 150) / h));
    placement.x = (cw - w * z) / 2 - left * z;
    placement.y = (ch - h * z) / 2 - top * z;
    pan(0, 0);
}

export function badge(s: Step) {
    return `<span class="type" data-kind="${s.kind}">${icon(s.kind!)}</span>`;
}

export function name(s: Step) { return s.name || "Untitled step"; }

export function draw(steps: Step[], arrows: Arrow[], selected: Item | null, invalid: Set<Step>) {
    nodes.replaceChildren();
    paths.replaceChildren();
    steps.forEach((s, i) => {
        const node = document.createElement("div");
        node.className = "node" + (s === selected ? " selected" : "") + (invalid.has(s) ? " invalid" : "");
        node.dataset.step = String(i);
        node.dataset.kind = s.kind!;
        node.tabIndex = 0;
        node.setAttribute("role", "button");
        node.setAttribute("aria-label", name(s));
        node.title = name(s);
        node.innerHTML = badge(s) + '<div class="copy"><strong></strong><small></small></div>' +
            ["n", "e", "s", "w"].map(p => `<i class="port ${p}" title="Drag or click to connect"></i>`).join("");
        node.querySelector("strong")!.textContent = name(s);
        node.querySelector("small")!.textContent = [s.kind, s.owner].filter(Boolean).join(" · ");
        nodes.append(node);
    });
    arrows.forEach((a, i) => {
        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        group.dataset.arrow = String(i);
        group.classList.toggle("selected", a === selected);
        group.innerHTML = '<path class="route"/><path class="hit"/><text/>';
        group.querySelector("text")!.textContent = a.label;
        paths.append(group);
    });
    layout(steps, arrows);
}

// During a drag, only the view moves. Pointer release makes one VMF edit.
export function layout(steps: Step[], arrows: Arrow[], moving?: Step, preview?: Point) {
    const point = (s: Step) => s === moving && preview ? preview : s;
    steps.forEach((s, i) => {
        const p = point(s);
        (nodes.children[i] as HTMLElement).style.transform = `translate(${p.x}px,${p.y}px)`;
    });
    arrows.forEach((a, i) => {
        const group = paths.children[i];
        const from = point(a.from!), to = point(a.to!);
        const dx = to.x - from.x, dy = to.y - from.y;
        const horizontal = Math.abs(dx) >= width + 15 || Math.abs(dy) < height + 12;
        const turn = horizontal && Math.abs(dy) > height + 40;
        const x = from.x + width / 2 + (horizontal && !turn ? Math.sign(dx) * (width / 2 + 5) : 0);
        const y = from.y + height / 2 + (horizontal && !turn ? 0 : Math.sign(dy) * (height / 2 + 5));
        const u = to.x + width / 2 - (horizontal ? Math.sign(dx) * (width / 2 + 9) : 0);
        const v = to.y + height / 2 - (horizontal ? 0 : Math.sign(dy) * (height / 2 + 9));
        const midX = (x + u) / 2, midY = (y + v) / 2;
        const curve = turn ? `V${v - Math.sign(dy)*24} Q${x} ${v} ${x + Math.sign(dx)*24} ${v} H${u}`
            : horizontal ? `C${midX} ${y} ${midX} ${v} ${u} ${v}`
                         : `C${x} ${midY} ${u} ${midY} ${u} ${v}`;
        for (const path of group.querySelectorAll("path")) path.setAttribute("d", `M${x} ${y} ${curve}`);
        const text = group.querySelector("text")!;
        text.setAttribute("x", String(midX));
        text.setAttribute("y", String((turn ? v : midY) + 4));
    });
}
