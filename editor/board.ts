import { type Item, Step } from "./diagram.js";
import { type Card, type WorkSync } from "./sync.js";
import { showMapping } from "./comparison.js";
import { icon } from "./icons.js";

const el = (id: string) => document.getElementById(id)!;
const roles = ["Writer", "Editor", "Publisher"];
let dragging: Card | null = null;

export function showBoard(work: WorkSync, selection: Set<Item>, refresh: () => void, focus: (id: string) => void) {
    const cards = [...work.board.cards];
    const keys = new Set([...selection].filter(item => item instanceof Step).map(s => s.id));
    const owners = [...new Set([...roles, ...cards.map(c => c.assignee || ""), ""])];
    const lanes = el("lanes");
    const edit = (card:Card, change: () => void) => {
        focus(card.key!);
        work.editCard(card, change);
        refresh();
    };
    function row(card: Card) {
        const node = document.createElement("div");
        node.className = "work-item";
        node.classList.toggle("chosen", keys.has(card.key));
        node.classList.toggle("complete", card.done);
        node.dataset.key = card.key!;
        node.draggable = true;
        node.innerHTML = `<span class="grip">${icon("grip")}</span>
            <input type="checkbox" class="complete-box">
            <input class="card-title" autocomplete="off" placeholder="Untitled step" maxlength="40">
            <span class="change-owner">${icon("swap")}<select></select></span>`;
        const done = node.querySelector<HTMLInputElement>(".complete-box")!;
        done.checked = card.done;
        done.title = "Complete on this board only";
        done.setAttribute("aria-label", "Complete " + card.title);
        done.onchange = () => edit(card, () => { card.done = done.checked; });
        const input = node.querySelector<HTMLInputElement>(".card-title")!;
        input.value = card.title || "";
        input.setAttribute("aria-label", "Card title");
        input.title = "Rename " + input.value;
        input.onchange = () => edit(card, () => { card.title = input.value.trim(); });
        input.onkeydown = e => {
            if (e.key === "Escape") input.value = card.title || "";
            if (e.key === "Enter" || e.key === "Escape") input.blur();
        };
        const select = node.querySelector("select")!;
        select.title = "Change owner";
        select.setAttribute("aria-label", "Reassign " + card.title);
        for (const owner of owners) select.add(new Option(owner || "Unassigned", owner));
        select.value = card.assignee || "";
        select.onchange = () => edit(card, () => { card.assignee = select.value; });
        node.ondragstart = e => {
            if (!e.dataTransfer) return;
            dragging = card;
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("application/x-vmf-card", "move");
            node.classList.add("lifting");
        };
        node.ondragend = () => {
            dragging = null;
            node.classList.remove("lifting");
            lanes.querySelectorAll(".over").forEach(n => n.classList.remove("over"));
        };
        node.querySelector<HTMLElement>(".grip")!.onclick = () => { focus(card.key!); refresh(); };
        return node;
    }

    showMapping(work, keys, key => { focus(key); refresh(); });
    lanes.replaceChildren();
    for (const owner of owners) {
        const group = cards.filter(c => (c.assignee || "") === owner);
        if (!owner && !group.length) continue;
        const lane = document.createElement("div");
        lane.className = "lane";
        lane.dataset.owner = owner;
        const label = owner || "Unassigned";
        lane.innerHTML = '<div class="lane-label"><span class="avatar"></span><strong class="ellipsis"></strong><small></small></div>';
        lane.querySelector(".avatar")!.textContent = label.slice(0,1).toUpperCase();
        lane.querySelector("strong")!.textContent = label;
        lane.querySelector("small")!.textContent = String(group.length);
        if (!group.length) lane.insertAdjacentHTML("beforeend", '<div class="empty">Drop a card here</div>');
        for (const card of group) lane.append(row(card));
        lane.ondragover = e => { if (dragging) { e.preventDefault(); lane.classList.add("over"); } };
        lane.ondragleave = e => { if (!lane.contains(e.relatedTarget as Node | null)) lane.classList.remove("over"); };
        lane.ondrop = e => {
            e.preventDefault();
            const card = dragging;
            dragging = null;
            if (card) edit(card, () => { card.assignee = owner; });
        };
        lanes.append(lane);
    }

    const pause = el("pause");
    if (work.changedKey) {
        const key = work.changedKey;
        const index = [...work.editor.document.steps].findIndex(s => s.id === key);
        const node = document.querySelector(`.node[data-step="${index}"]`);
        const card = [...lanes.querySelectorAll<HTMLElement>(".work-item")].find(n => n.dataset.key === key);
        const arrows = new Set(work.updated.get(key)?.values());
        if (arrows.has("←")) node?.classList.add("updated");
        if (arrows.has("→") || !arrows.size) card?.classList.add("updated");
        card?.scrollIntoView({block:"nearest"});
        work.changedKey = undefined;
    }
    pause.title = work.paused ? "Resume automatic sync" : "Pause automatic sync";
    pause.innerHTML = work.paused ? icon("resume")+"Resume" : icon("pause")+"Live sync";
    pause.setAttribute("aria-label", pause.title);
    pause.classList.toggle("paused", work.paused);
    pause.onclick = () => { work.toggle(); refresh(); };
    const issue = work.conflict;
    el("feedback").classList.toggle("pending", work.paused);
    el("conflict").hidden = !issue;
    el("direction").textContent = work.direction;
    el("message").textContent = work.message;
    el("writes").textContent = work.writes + (work.writes === 1 ? " write" : " writes");
    if (issue) {
        const card = cards.find(c => c.key === issue.key)!;
        const step = [...work.editor.document.steps].find(s => s.id === issue.key);
        const title = issue.rule === "title";
        el("direction").textContent = "Choose which edit to keep";
        el("message").textContent = step
            ? `The ${title ? "name" : "owner"} differs. Diagram “${title ? step.name : step.owner}” · Board “${title ? card.title : card.assignee}”`
            : `The step was deleted and its card changed. Undo the deletion or keep it deleted.`;
        el("keep-board").hidden = !step;
        el("keep-diagram").textContent = step ? "Keep diagram" : "Keep deletion";
        el("keep-diagram").onclick = () => { work.resolve("diagram"); refresh(); };
        el("keep-board").onclick = () => { work.resolve("board"); refresh(); };
    }
}
