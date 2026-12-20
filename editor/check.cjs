const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium } = require("playwright-core");

async function check(browser) {
    const errors = [];
    const page = await browser.newPage({ viewport: { width: 1400, height: 820 } });
    page.on("pageerror", e => { errors.push(e.message); console.error(e); });
    page.on("request", r => { if (!r.url().startsWith("file:")) errors.push(r.url()); });
    page.setDefaultTimeout(5000);
    const $ = selector => page.locator(selector);
    const click = selector => $(selector).click();
    const counts = async (nodes, edges) => {
        assert.equal(await $(".node").count(), nodes);
        assert.equal(await $("#outline button").count(), nodes);
        assert.equal(await $(".route").count(), edges);
    };
    const field = async (id, value) => {
        await $(id).fill(value);
        await $(id).press("Enter");
    };
    const center = async selector => {
        const {x,y,width,height} = await $(selector).boundingBox();
        return [x+width/2,y+height/2];
    };
    const drag = async (selector, to) => {
        await page.mouse.move(...await center(selector));
        await page.mouse.down();
        await page.mouse.move(...to, {steps: 12});
        await page.mouse.up();
    };
    const url = pathToFileURL(resolve(__dirname, "build/index.html")).href;
    await page.goto(url);
    await counts(5, 5);
    assert.ok(await $("#undo").isDisabled());
    assert.match(await $("#health").innerText(), /Model valid/);

    const review = '.node[data-step="1"]';
    const point = await center(review);
    const moved = [point[0]+98, point[1]-45];
    await drag(review, moved);
    assert.notEqual(await $("#field-x").inputValue(), "280");
    assert.notEqual(await $("#field-y").inputValue(), "162");
    await click("#undo");
    assert.deepEqual(await center(review), point);
    assert.ok(await $("#undo").isDisabled(), "one drag is one undo step");
    await click("#redo");
    const result = await center(review);
    assert.ok(result.every((n,i) => Math.abs(n - moved[i]) < 1));
    await click("#undo");
    await field("#field-name", "");
    assert.match(await $("#health").innerText(), /validation issue/);
    assert.ok(await $("#redo").isDisabled(), "a new edit discards redo");
    await field("#field-name", "Edit <notes>");
    assert.match(await $("#health").innerText(), /Model valid/);
    assert.match(await $("#outline").innerText(), /Edit <notes>/);
    assert.equal(await $(review + " strong").innerText(), "Edit <notes>");
    await click("#delete");
    await counts(4, 2);
    await page.keyboard.press("Control+z");
    await counts(5, 5);
    assert.equal(await $(review + " strong").innerText(), "Edit <notes>");
    await click("#redo");
    await counts(4, 2);
    await click("#undo");

    await drag("#palette button:nth-child(2)", [946,253]);
    await counts(6,5);
    await drag('.node[data-step="0"] .port.e', await center('.node[data-step="5"]'));
    await counts(6,6);
    await field("#field-label", "Later");
    assert.match(await $("#paths").textContent(), /Later/);
    await click("#connect");
    await click('.node[data-step="5"]');
    await click('.node[data-step="4"]');
    await counts(6,7);
    await click("#delete");
    await counts(6,6);
    await click("#undo");
    await counts(6,7);

    const downloading = page.waitForEvent("download");
    await click("#save");
    const json = await fs.readFile(await (await downloading).path(), "utf8");
    const snapshot = JSON.parse(json);
    assert.equal(snapshot.steps.length, 6);
    assert.equal(snapshot.arrows.length, 7);
    await page.reload();
    await $("#file").setInputFiles({ name:"edited.json", mimeType:"application/json", buffer:Buffer.from(json) });
    await page.waitForSelector('.node[data-step="5"]');
    await counts(6,7);
    assert.match(await $("#paths").textContent(), /Later/);
    assert.equal(await $(review + " strong").innerText(), "Edit <notes>");
    assert.ok(await $("#undo").isDisabled(), "the loaded document starts a new history");
    await click("#outline button:nth-child(2)");
    assert.equal(await $("#field-name").inputValue(), "Edit <notes>");
    await click("#delete");
    await counts(5,4);
    await $("#file").setInputFiles({ name:"bad.json", mimeType:"application/json", buffer:Buffer.from('{"arrows":[{}]}') });
    await page.waitForFunction(() => document.getElementById("toast").textContent.includes("Could not open"));
    await counts(5,4);
    await click("#undo");
    await counts(6,7);

    page.once("dialog", dialog => dialog.accept());
    await click("#new");
    await counts(0,0);
    await field("#title", "My diagram");
    await click("#palette button:first-child");
    await counts(1,0);
    await click("#undo");
    await counts(0,0);
    await page.setViewportSize({width:390,height:790});
    await page.reload();
    await counts(5,5);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
    await click(review);
    await field("#field-name","Mobile review");
    await page.keyboard.press("Escape");
    assert.equal(await $(review + " strong").innerText(), "Mobile review");
    await click("#add");
    await click("#palette button:nth-child(2)");
    await counts(6,5);
    await click("#undo");
    await counts(5,5);
    assert.deepEqual(errors, []);
    console.log("Verified offline desktop and mobile editing, grouped movement and deletion, validation, branching, connections, file round-trip and failed import.");
}

(async () => {
    const browser = await chromium.launch({ channel: "chrome" });
    try { await check(browser); } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
