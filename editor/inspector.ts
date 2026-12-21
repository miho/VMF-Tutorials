import { Arrow, type Item, kinds, Step } from "./diagram.js";
import { badge, name } from "./graph.js";
import { icon } from "./icons.js";

export function row(text: string, prefix: string, click: (event: MouseEvent) => void) {
    const button = document.createElement("button");
    button.innerHTML = prefix + '<span class="ellipsis"></span>';
    button.lastElementChild!.textContent = text;
    button.title = text;
    button.onclick = click;
    return button;
}

export function inspect(selection: ReadonlySet<Item>, edges: Arrow[], edit: (act: () => void) => void,
                        select: (target: Item, event: MouseEvent) => void) {
    const fields = document.getElementById("fields")!;
    const links = document.getElementById("links")!;
    fields.replaceChildren();
    links.replaceChildren();
    if (!selection.size) {
        fields.innerHTML = '<p class="hint">Select a step or connection to edit its properties.</p>';
        return;
    }
    if (selection.size > 1) {
        const items = [...selection];
        const steps = items.filter(s => s instanceof Step).length;
        const type = steps === items.length ? "steps" : steps ? "items" : "connections";
        const hint = steps ? "Drag a selected step to move the group. Deleting steps also removes their connections."
            : "Press Delete to remove these connections together.";
        fields.innerHTML = `<div class="summary"><strong>${items.length} ${type} selected</strong><p class="hint">${hint}</p></div>`;
        links.innerHTML = '<h2>Selection</h2><div class="connections"></div>';
        for (const target of items) {
            const text = target instanceof Step ? name(target) : name(target.from!) + " → " + name(target.to!);
            const prefix = target instanceof Step ? badge(target.kind!) : icon("connect");
            links.lastElementChild!.append(row(text, prefix, e => select(target, e)));
        }
        return;
    }
    const [item] = selection;
    // The model supplies the field list and captions. Hide implementation details such as IDs.
    for (const property of item.vmfType.properties) {
        const [caption] = property.annotationValues("field");
        if (!caption) continue;
        const key = property.name, value = Reflect.get(item, key);
        const label = document.createElement("label");
        label.textContent = caption;
        const control = key === "kind" ? document.createElement("select") : document.createElement("input");
        control.autocomplete = "off";
        control.id = "field-" + key;
        if (control instanceof HTMLSelectElement) {
            for (const kind of kinds) control.add(new Option(kind));
        } else if (typeof value === "number") {
            label.className = "short";
            control.type = "number";
            control.min = "-1000000";
            control.max = "1000000";
        } else {
            control.placeholder = "Optional";
            if (key === "name") control.placeholder = "Enter a name";
        }
        control.value = String(value ?? "");
        control.onchange = () => {
            if (!control.checkValidity() || (typeof value === "number" && !control.value)) {
                control.value = String(value);
                return;
            }
            edit(() => Reflect.set(item, key, typeof value === "number" ? Number(control.value) : control.value.trim()));
        };
        control.onkeydown = e => {
            if (e.key === "Escape") control.value = String(value ?? "");
            if (e.key === "Escape" || e.key === "Enter") control.blur();
        };
        label.append(control);
        fields.append(label);
    }
    links.innerHTML = '<h2>Connections</h2><div class="connections"></div>';
    const list = links.lastElementChild!;
    if (item instanceof Step) {
        for (const edge of edges) {
            if (edge.from !== item && edge.to !== item) continue;
            const outgoing = edge.from === item;
            const other = outgoing ? edge.to! : edge.from!;
            const prefix = outgoing ? icon("arrow") : '<span style="display:flex;transform:rotate(180deg)">' + icon("arrow") + "</span>";
            const target = row(name(other), prefix, e => select(edge, e));
            target.title = `${name(edge.from!)} → ${name(edge.to!)} · Edit connection`;
            list.append(target);
        }
        if (!list.childElementCount) list.innerHTML = '<p class="hint">Drag from a round port to another step to connect them.</p>';
    } else {
        for (const s of [item.from!, item.to!]) list.append(row(name(s), badge(s.kind!), e => select(s, e)));
    }
}
