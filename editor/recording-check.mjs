import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Arrow, Session, Step, link, step } from "./diagram.js";
import { Recording } from "./recording.js";

const sample = Recording.open(readFileSync("../replay/article.json", "utf8"));
assert.equal(sample.recording.frames.length, 5);
assert.equal(sample.live.arrows.count, 5);

const { live, recording } = Recording.example(162);
const session = new Session(live, batch => recording.capture("", live, batch.changes));
recording.attach(live);

// A full graph check resolves IDs for both steps and arrows through the registry.
// Track unrelated types so the test also catches falling back on every frame.
const registry = recording.journal.registry;
const lookup = registry.typeForClass;
const indexed = new Set();
registry.typeForClass = function(type, path) {
    if (path === "journal") indexed.add(type);
    return lookup.call(this, type, path);
};
try {
    const review = live.steps.at(1);
    for (let i = 0; i < 100; i++)
        session.move(new Map([[review, { x: review.x + 1, y: review.y + 2 }]]));
    session.edit(() => review.name = "Review copy");
    session.edit(() => review.owner = "Writer");
    assert.equal(recording.frames.length, 5 + 102);
    assert.ok(indexed.has(Step) && !indexed.has(Arrow));

    indexed.clear();
    const arrow = live.arrows.at(0), id = arrow.id;
    session.edit(() => arrow.label = "Next");
    session.edit(() => arrow.fromPort = "e");
    assert.equal(arrow.id, id);
    assert.ok(indexed.has(Arrow) && !indexed.has(Step));

    indexed.clear();
    session.add(step("Task", "Proofread", 30, 40));
    assert.ok(indexed.has(Arrow), "Adding a step must check the full graph");
    indexed.clear();
    session.edit(() => review.name = "Review again");
    assert.ok(!indexed.has(Arrow), "Scalar verification resumes after the structural edit");

    const start = recording.frames.length;
    const beforeDelete = session.save();
    const outside = step("Task", "Outside", 0, 0);
    assert.throws(() => session.add(step("Task", "", 0, 0)), { name: "ModelValidationError" });
    assert.throws(() => session.add(link(review, outside)), /outside this diagram/);
    assert.equal(recording.frames.length, start);
    assert.equal(session.save(), beforeDelete);
    session.remove(new Set([review, arrow]));
    assert.equal(recording.frames.length, start + 1);
    const removed = session.save();
    assert.equal(session.history.undo(), "applied");
    assert.equal(session.save(), beforeDelete);
    assert.equal(session.history.redo(), "applied");
    assert.equal(session.save(), removed);
    const reopened = Recording.open(recording.save());
    assert.equal(reopened.recording.frames.length, start + 3);
    const restored = reopened.recording.seek(start + 2).model;
    assert.equal(restored.steps.at(1).id, review.id);
    assert.ok([...restored.arrows].some(edge => edge.to === restored.steps.at(1)));
    assert.equal(session.history.undo(), "applied");

    // Bypass notifications on an unrelated object. Verification must still reject the frame.
    const before = recording.frames.length;
    Object.defineProperty(live.arrows.at(0), "label", { value: "Missed edit" });
    assert.throws(() => session.edit(() => review.x++), /Uncaptured journal edit/);
    assert.equal(recording.frames.length, before);
    console.log("Verified draft edits, rejected insertions, delete, undo, redo, reopening and missed writes.");
} finally {
    registry.typeForClass = lookup;
    session.close();
    recording.close();
}
