import { type Point, type Port, ports } from "./diagram.js";

export const width = 192, height = 80;
const gap = 28, bendCost = 64;
const normal: Record<Port, Point> = {
    n: { x: 0, y: -1 }, e: { x: 1, y: 0 }, s: { x: 0, y: 1 }, w: { x: -1, y: 0 }
};

function ends(step: Point, port: string | null, clearance: number, other: Point, floating = false) {
    return ports.filter(side => !port || side === port).map(side => {
        const { x, y } = normal[side];
        const at = (offset: number) => ({
            x: step.x + width/2 + x*(width/2 + offset),
            y: step.y + height/2 + y*(height/2 + offset)
        });
        // Shorten the first straight segment when two ports are close together.
        const extent = x ? width : height;
        const space = x*(other.x-step.x) + y*(other.y-step.y) - extent;
        const room = floating ? space + extent/2 : space/2;
        const lead = room > 0 ? Math.min(gap, Math.max(clearance+1, room)) : gap;
        return { tip: at(clearance), lead: at(lead) };
    });
}

const distance = (a: Point, b: Point) => Math.abs(b.x-a.x) + Math.abs(b.y-a.y);

// Remove redundant vertices. Reject a route that doubles back through its own port.
function simplify(vertices: Point[]) {
    const points: Point[] = [];
    for (const p of vertices) {
        const b = points.at(-1), a = points.at(-2);
        if (b && !distance(b, p)) continue;
        if (a && b && (a.x === b.x && b.x === p.x || a.y === b.y && b.y === p.y)) {
            if ((b.x-a.x)*(p.x-b.x) + (b.y-a.y)*(p.y-b.y) < 0) return null;
            points.pop();
        }
        points.push(p);
    }
    return points;
}

// Round only the bends. The arrowhead and label stay on straight segments.
function stroke(points: Point[]) {
    let path = `M${points[0].x} ${points[0].y}`, label = points[0], longest = -1;
    let lastRadius = 0;
    for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i], c = points[i+1];
        const length = distance(a, b);
        const r = c ? Math.min(20, length/2, distance(b, c)/2) : 0;
        const x = Math.sign(b.x-a.x), y = Math.sign(b.y-a.y);
        path += ` L${b.x-r*x} ${b.y-r*y}`;
        if (c) path += ` Q${b.x} ${b.y} ${b.x+r*Math.sign(c.x-b.x)} ${b.y+r*Math.sign(c.y-b.y)}`;
        const straight = length - lastRadius - r;
        if (straight > longest) {
            longest = straight;
            label = { x: a.x + x*(lastRadius+straight/2), y: a.y + y*(lastRadius+straight/2) };
        }
        lastRadius = r;
    }
    return { path, label };
}

// Score straight runs, elbows and detours in diagram coordinates. Reserve the runs of
// each finished link so the next one prefers a clear lane over tracing the same line.
export class Router {
    private readonly horizontal = new Map<number, [number, number][]>();
    private readonly vertical = new Map<number, [number, number][]>();

    constructor(private readonly steps: Point[]) {}

    private segment(a: Point, b: Point, reserve: boolean) {
        const across = a.y === b.y;
        const lines = across ? this.horizontal : this.vertical;
        const lane = across ? a.y : a.x;
        const low = across ? Math.min(a.x, b.x) : Math.min(a.y, b.y);
        const high = low + distance(a, b);
        const occupied = lines.get(lane) ?? [];
        if (reserve) {
            occupied.push([low, high]);
            lines.set(lane, occupied);
            return 0;
        }
        let cost = 0;
        for (const [start, end] of occupied) {
            const overlap = Math.min(end, high) - Math.max(start, low);
            if (overlap > 0) cost += 160 + 5*overlap;
        }
        for (const s of this.steps) {
            const blocked = across
                ? lane > s.y-4 && lane < s.y+height+4 && low < s.x+width+4 && high > s.x-4
                : lane > s.x-4 && lane < s.x+width+4 && low < s.y+height+4 && high > s.y-4;
            if (blocked) cost += 1e7;
        }
        return cost;
    }

    route(from: Point, fromPort: string | null, to: Point, toPort: string | null, preview = false) {
        const floating = preview && !this.steps.includes(to);
        const starts = ends(from, fromPort, 5, to, floating);
        const targets = floating ? [{ tip: to, lead: to }] : ends(to, toPort, 11, from);
        let best: Point[] = [], score = Infinity;
        for (const start of starts) for (const end of targets) {
            const a = start.lead, b = end.lead;
            const tryPath = (...via: Point[]) => {
                const points = simplify([start.tip, a, ...via, b, end.tip]);
                if (!points) return;
                let cost = (points.length - 2)*bendCost;
                for (let i = 1; i < points.length; i++) cost += distance(points[i-1], points[i]);
                if (cost >= score) return;
                for (let i = 1; i < points.length; i++) {
                    cost += this.segment(points[i-1], points[i], false);
                    if (cost >= score) return;
                }
                best = points;
                score = cost;
            };
            const viaX = (x: number) => tryPath({ x, y: a.y }, { x, y: b.y });
            const viaY = (y: number) => tryPath({ x: a.x, y }, { x: b.x, y });

            viaX((a.x+b.x)/2);
            viaY((a.y+b.y)/2);
            tryPath({ x: a.x, y: b.y });
            tryPath({ x: b.x, y: a.y });
            // Go around the outside when another step sits between the two ports,
            // or when both ports face away from one another.
            if (score > distance(start.tip, end.tip) + 2*bendCost) {
                viaX(Math.min(from.x, to.x)-gap);
                viaX(Math.max(from.x, to.x)+width+gap);
                viaY(Math.min(from.y, to.y)-gap);
                viaY(Math.max(from.y, to.y)+height+gap);
            }
        }
        // Two steps can be placed exactly on top of one another while dragging.
        if (!best.length) best = [starts[0].tip, starts[0].lead, targets[0].tip];
        if (!preview) for (let i = 1; i < best.length; i++) this.segment(best[i-1], best[i], true);
        return stroke(best);
    }
}
