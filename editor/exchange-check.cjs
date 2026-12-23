// Run from editor/ after npm run build. Exercise the same files as a visitor.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { execFileSync } = require("node:child_process");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

async function exchange(browser) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 820 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => { if (!r.url().startsWith("file:")) errors.push(r.url()); });
    page.setDefaultTimeout(5000);
    const root = resolve(process.argv[2] || "..");
    const html = process.argv[2] ? resolve(root, "Replay.html") : resolve("build/replay/index.html");
    const folder = resolve("build/exchange");
    await fs.mkdir(folder, { recursive: true });
    const download = async (id, name) => {
        const pending = page.waitForEvent("download");
        await page.click(id);
        const file = resolve(folder, name + ".json");
        await (await pending).saveAs(file);
        return file;
    };
    const open = async (path, position) => {
        await page.reload();
        await page.locator("#file").setInputFiles(path);
        await page.waitForFunction(n => document.getElementById("toast").textContent.startsWith("Opened ") &&
            document.getElementById("seek").max === String(n), position);
    };
    await page.goto(pathToFileURL(html).href);
    if (process.argv[3]) await open(resolve(process.argv[3]), 7);
    else {
        await page.click("#delete");
        await page.click("#undo");
    }
    await page.click("#journal");
    let source = await download("#export", "browser");
    let position = 7;
    const names = ["Java", "C#", "Python", "TypeScript"];
    for (const [i, language] of ["java", "csharp", "python", "typescript"].entries()) {
        const result = resolve(folder, language + ".json");
        execFileSync(process.env.PYTHON || "python", [resolve(root, "replay/run.py"), language, source, result],
            { stdio: "inherit", timeout: 240000 });
        await open(result, ++position);
        const diagram = JSON.parse(await fs.readFile(await download("#save", language + "-model"), "utf8"));
        assert.equal(diagram.steps.length, 5);
        assert.equal(diagram.arrows.length, 5);
        assert.equal(diagram.steps[0].name, "Edited in " + names[i]);
        assert.equal(diagram.steps[0].x, 280 + (i + 1) * 80);
        assert.equal(diagram.steps[0].y, (i + 1) * 40);
        assert.ok(await page.isDisabled("#undo"));
        await page.click("#previous");
        assert.match(await page.innerText(".node[data-step='0'] strong"),
            new RegExp(i ? "Edited in " + names[i - 1] : "Draft ready"));
        await page.click("#live");
        source = result;
    }
    await page.click(".node[data-step='0']");
    await page.fill("#field-name", "Back in the browser");
    await page.press("#field-name", "Enter");
    assert.equal(await page.textContent("#position"), "12 / 12");
    await page.click("#undo");
    assert.equal(await page.inputValue("#field-name"), "Edited in TypeScript");
    assert.equal(await page.textContent("#position"), "13 / 13");
    assert.deepEqual(errors, []);
    console.log("Browser → Java → C# → Python → TypeScript → browser passed, including edits and undo.");
}

(async () => {
    const browser = await chromium.launch({ channel: "chrome" });
    try { await exchange(browser); } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
