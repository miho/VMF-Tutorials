import { SyncMapping } from "@mihosoft/vmf-sync";
import { Diagram, Step, StepProperties } from "./build/generated-src/vmf-main-typescript/flow/model.g.js";
import { Board, Card, CardProperties } from "./build/generated-src/vmf-main-typescript/planning/model.g.js";

// The editor also displays this function in the mapping lesson.
export function connectModels(diagram: Diagram, board: Board, completed: ReadonlySet<string>) {
    const mapping = new SyncMapping(
        { root: diagram, items: diagram.steps, key: StepProperties.id,
          create: id => Object.assign(new Step(), { id, kind: "Task" }) },
        { root: board, items: board.cards, key: CardProperties.key,
          create: key => Object.assign(new Card(), { key, done: completed.has(key) }) }
    )
    .field("title", StepProperties.name, CardProperties.title)
    .field("assignment", StepProperties.owner, CardProperties.assignee);

    const initial = mapping.transform("left-to-right");
    if (!initial.ok) throw new Error(initial.issues[0].code);
    return { initial, session: mapping.open("both", "propagate") };
}
