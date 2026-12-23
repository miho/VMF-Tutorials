const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { chromium } = require("playwright-core");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

async function check(browser) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 820 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => { if (!r.url().startsWith("file:")) errors.push(r.url()); });
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(resolve(process.argv[2] || "build/replay/index.html")).href);
    const $ = q => page.locator(q);
    const click = q => $(q).click();
    const frame = async (position, steps, edges) => {
        assert.equal(await $("#position").textContent(), position);
        assert.equal(await $(".node").count(), steps);
        assert.equal(await $(".route").count(), edges);
    };
    const download = async q => {
        const file = page.waitForEvent("download");
        await click(q);
        return JSON.parse(await fs.readFile(await (await file).path(), "utf8"));
    };
    const open = async model => {
        await $("#file").setInputFiles({ name:"flow.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(model)) });
    };
    const inspect = async () => {
        await click("#journal");
        const json = JSON.parse(await $("#frame-json").textContent());
        await click("#close-journal");
        return json;
    };
    const field = async (q, value) => {
        await $(q).fill(value);
        await $(q).press("Enter");
    };
    await frame("5 / 5", 5, 5);
    assert.ok(await $("#undo").isDisabled());
    await click("#play");
    await frame("0 / 5", 1, 0);
    await page.waitForFunction(() => document.getElementById("seek").value === "1");
    await click("#play");
    await frame("1 / 5", 2, 1);
    assert.equal(await $("#field-name").inputValue(), "Review article");
    assert.ok(await $("#field-name").isDisabled());
    await $("#seek").press("Home");
    assert.equal((await inspect()).steps.length, 1);
    await click("#next");
    await click("#live");
    const review = '.node[data-step="1"]';
    const center = async selector => {
        const b = await $(selector).boundingBox();
        return [b.x+b.width/2, b.y+b.height/2];
    };
    const drag = async (from, to) => {
        await page.mouse.move(...await center(from));
        await page.mouse.down();
        await page.mouse.move(...to, {steps: 10});
        await page.mouse.up();
    };
    const [x,y] = await center(review);
    await drag(review, [x+68,y-31]);
    await frame("6 / 6", 5, 5);
    const moved = await inspect();
    assert.equal(moved.format, "vmf-journal");
    assert.equal(moved.base.sequence, 5);
    assert.deepEqual(moved.transactions[0].operations.map(c => c.property), ["x","y"]);
    await field("#field-name","Review copy");
    await click("#delete");
    await frame("8 / 8", 4, 2);
    assert.equal((await inspect()).transactions[0].operations.length, 4);
    await click("#undo");
    await frame("9 / 9", 5, 5);
    assert.match(await $("#action").textContent(), /Undo/);
    const live = await download("#save");
    const liveScale = await $("#scale").innerText();
    await click("#previous");
    await click("#minus");
    await frame("8 / 9", 4, 2);
    for (const id of ["undo","redo","save","delete","connect"]) assert.ok(await $("#"+id).isDisabled());
    await page.keyboard.press("Control+z");
    await page.keyboard.press("Delete");
    await frame("8 / 9", 4, 2);
    await click("#previous");
    assert.equal(await $(review+" strong").innerText(), "Review copy");
    await $("#seek").press("Home");
    await $("#seek").press("End");
    await frame("9 / 9", 5, 5);
    assert.equal(await $(review+" strong").innerText(), "Review copy");
    await click("#live");
    assert.deepEqual(await download("#save"), live);
    assert.equal(await $("#scale").innerText(), liveScale);
    await click("#redo");
    await frame("10 / 10", 4, 2);
    await click("#undo");
    await click(review);
    await field("#field-owner","Writer");
    assert.ok(await $("#redo").isDisabled());
    await drag('.node[data-step="0"] .port.e', await center('.node[data-step="4"] .port.n'));
    await field("#field-label","Direct");
    await frame("14 / 14", 5, 6);
    await click("#journal");
    const recording = await download("#export");
    await click("#close-journal");
    assert.equal(recording.frames.length, 14);
    for (const [i, { journal }] of recording.frames.entries()) {
        assert.deepEqual(journal.base, { checkpoint: recording.checkpointId, sequence: i });
        assert.equal(journal.transactions.length, 1);
        assert.equal(journal.transactions[0].sequence, i + 1);
    }
    for (const i of [8, 10]) {
        const restored = recording.frames[i].journal.transactions[0].operations.flatMap(op => op.created);
        assert.equal(restored.length, 4, "Undo carries the deleted step and all three links");
    }
    const final = await download("#save");
    await page.reload();
    await open(recording);
    await page.waitForFunction(() => document.getElementById("seek").max === "14");
    await frame("14 / 14", 5, 6);
    assert.deepEqual(await download("#save"), final);
    assert.ok(await $("#undo").isDisabled(), "a recording is independent of the live undo stack");
    await click("#previous");
    await click("#play");
    await page.waitForFunction(() => document.getElementById("record-state").textContent === "Replay");
    assert.match(await $("#paths").textContent(), /Direct/);
    await click("#live");
    recording.frames[6].journal.base.sequence = 4;
    await open(recording);
    await page.waitForFunction(() => document.getElementById("toast").textContent.includes("Could not open"));
    assert.deepEqual(await download("#save"), final);
    await open(live);
    await page.waitForFunction(() => document.getElementById("seek").max === "0");
    await frame("0 / 0", 5, 5);
    await page.keyboard.press("Control+a");
    const [u,v] = await center(review);
    await drag(review, [u+47, v-22]);
    assert.equal((await inspect()).transactions[0].operations.length, 10);
    await click("#delete");
    await frame("2 / 2", 0, 0);
    await click("#undo");
    await frame("3 / 3", 5, 5);
    await click("#previous");
    await frame("2 / 3", 0, 0);
    await click("#next");
    await frame("3 / 3", 5, 5);
    await click("#live");
    page.once("dialog", dialog => dialog.accept());
    await click("#new");
    await frame("0 / 0", 0, 0);
    await click("#palette button:first-child");
    await frame("1 / 1", 1, 0);
    await click("#previous");
    await frame("0 / 1", 0, 0);
    await click("#next");
    await frame("1 / 1", 1, 0);
    await page.setViewportSize({width:390,height:790});
    await page.reload();
    await click("#theme");
    await click("#previous");
    await frame("4 / 5", 5, 4);
    await click("#journal");
    assert.ok(await $("#export").isVisible());
    await page.keyboard.press("Escape");
    await click("#live");
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.deepEqual(errors, []);
    console.log("Verified independent replay, seeking, grouped frames, undo branches, JSON round-trip and rejection, and mobile playback.");
}

(async () => {
    const browser = await chromium.launch({ channel: "chrome" });
    try { await check(browser); } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
