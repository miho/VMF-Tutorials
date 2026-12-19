// Use the Chrome installation on the Ubuntu runner. The reader itself is self-contained.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

async function check(browser) {
    const page = await browser.newPage();
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, "../build/VMF-Tutorials.html")).href);
    const keys = await page.locator("aside a").evaluateAll(links => links.map(a => a.hash.slice(1)));
    assert.equal(new Set(keys).size, await page.locator('template[id^="page-"]').count());
    assert.ok(await page.locator(".brand img").evaluate(img => img.naturalWidth > 0));

    for (const width of [1280, 390]) {
        await page.setViewportSize({width, height: 850});
        for (const key of keys) {
            await page.evaluate(key => { location.hash = key; }, key);
            await page.locator(`main[data-page="${key}"] h1`).waitFor({state: "attached"});
            await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
            const size = await page.evaluate(() => document.documentElement.scrollWidth);
            assert.ok(size <= width + 1, `${key} overflows at ${width}px`);
        }
    }

    await page.locator("#menu").click();
    await page.locator('[data-course="csharp"]').click();
    await page.locator('main[data-page="cs-01"]').waitFor();
    await page.locator("#menu").click();
    await page.locator("input").fill("C# edit command");
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="edit-csharp"]').waitFor();
    await page.locator("article a[data-source]").first().click();
    await page.locator("dialog[open] pre code").waitFor();
    await page.locator("#close").click();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="sync-csharp"]').waitFor();
    await page.locator('nav.tabs a[href="#sync-python"]').click();
    await page.locator('main[data-page="sync-python"]').waitFor();

    await page.setViewportSize({width: 1280, height: 850});
    await page.locator("input").fill("MSBuild");
    await page.locator("input").press("Enter");
    await page.waitForURL(url => url.hash === "#csharp/generate-with-msbuild");
    await page.reload();
    await page.locator("article #generate-with-msbuild").waitFor();
    assert.deepEqual(errors, []);
    console.log(`Checked ${keys.length} pages at desktop and mobile widths, search, source view and navigation`);
}

(async () => {
    const browser = await chromium.launch({channel: "chrome"});
    try {
        await check(browser);
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
