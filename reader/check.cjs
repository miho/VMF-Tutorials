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
    const courses = {java: "java", csharp: "cs", typescript: "ts", python: "py"};
    const lessons = [
        "01", "02", "01b", "02b", "05", "03", "03b", "03r", "08", "08b",
        "03c", "04", "04b", "04c", "04d", "06", "07", "07b", "07c", "09b",
        "09", "10", "10b", "10c", "11", "12", "13", "13b"
    ];
    const projects = {
        "01": "01", "02": "02", "01b": "02b", "03": "03", "03r": "03b", "08": "03c",
        "08b": "03d", "04": "04", "04b": "04b", "06": "06", "07": "07", "07b": "12",
        "07c": "10", "09": "13", "10b": "05b", "11": "17", "12": "17b", "13": "21"
    };
    const route = (lang, n) => (lang === "java" && projects[n]) || courses[lang] + "-" + n;
    for (const lang of Object.keys(courses)) {
        const links = page.locator(`aside a[data-lesson][data-lang="${lang}"]`);
        assert.deepEqual(await links.evaluateAll(as => as.map(a => a.hash)), lessons.map(n => "#" + route(lang, n)));
        for (const [old, number] of [["edit", "04b"], ["sync", "13"]]) {
            await page.evaluate(hash => { location.hash = hash; }, `${old}-${lang}`);
            await page.waitForURL(url => url.hash === "#" + route(lang, number));
        }
    }
    for (const [number, project] of Object.entries(projects)) {
        await page.evaluate(n => { location.hash = "java-" + n; }, number);
        await page.waitForURL(url => url.hash === "#" + project);
        await page.locator(`main[data-page="${project}"]`).waitFor();
    }
    assert.ok(await page.locator(".brand img").evaluate(img => img.naturalWidth > 0));

    for (const width of [1280, 390]) {
        await page.setViewportSize({width, height: 850});
        for (const key of keys) {
            await page.evaluate(key => { location.hash = key; }, key);
            await page.locator(`main[data-page="${key}"] h1`).waitFor({state: "attached"});
            await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
            const lesson = await page.locator('aside a[aria-current="page"]').getAttribute("data-lesson");
            if (key === "home" || lesson === "11") {
                const replay = page.locator('article a[href="https://miho.github.io/VMF-Tutorials/replay/"]');
                assert.ok(await replay.isVisible(), key);
                assert.equal(await replay.getAttribute("target"), "_blank");
            }
            if (key === "home" || lesson === "13" || lesson === "13b") {
                const demo = page.locator('article a[href="https://miho.github.io/VMF-Tutorials/sync/"]');
                assert.ok(await demo.isVisible(), key);
                assert.equal(await demo.getAttribute("target"), "_blank");
            }
            if (lesson === "04d" || lesson === "11") {
                const text = await page.locator("article").innerText();
                assert.match(text, lesson === "04d" ? /require_?valid\(/i : /publish_?segment\(/i, key);
            }
            if (lesson === "04b") {
                const output = await page.locator("article").innerText();
                assert.deepEqual(output.match(/^Refresh: .+$/gm), [
                    "Refresh: Published (children: 1)",
                    "Refresh: Draft (children: 0)",
                    "Refresh: Published (children: 1)"
                ], key);
            }
            if (lesson) {
                const tabs = await page.locator("nav.tabs a").evaluateAll(as => as.map(a => a.hash));
                assert.deepEqual(tabs, Object.keys(courses).map(lang => "#" + route(lang, lesson)));
                assert.equal(await page.locator('nav.tabs a[aria-current]').getAttribute("href"), "#" + key);
                assert.equal(await page.locator("aside a[data-lesson]:not([hidden])").count(), lessons.length);
                const lang = await page.locator('aside a[aria-current="page"]').getAttribute("data-lang");
                const path = [lang, ...lessons.map(n => route(lang, n))];
                if (lang === "java") path.push("05");
                const i = path.indexOf(key);
                const actual = await page.locator("footer a").evaluateAll(as => as.map(a => a.hash.slice(1)));
                assert.deepEqual(actual, [path[i - 1], path[i + 1]].filter(Boolean), key);
            }
            const size = await page.evaluate(() => document.documentElement.scrollWidth);
            assert.ok(size <= width + 1, `${key} overflows at ${width}px`);
        }
    }

    await page.locator("#about-data").click();
    assert.match(await page.locator("#privacy").innerText(), /GitHub Pages/);
    await page.locator("#close-privacy").click();
    await page.locator("header .brand").click();
    await page.locator('main[data-page="home"]').waitFor();
    await page.locator('.paths a[href="#04b"]').click();
    await page.locator('main[data-page="04b"]').waitFor();
    await page.locator("#menu").click();
    await page.locator('[data-course="csharp"]').click();
    await page.locator('main[data-page="cs-04b"]').waitFor();
    await page.locator("header .brand").click();
    await page.locator('main[data-page="home"]').waitFor();
    await page.locator("#menu").click();
    await page.locator('[data-course="csharp"]').click();
    await page.locator('main[data-page="csharp"]').waitFor();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="cs-01"]').waitFor();
    await page.locator('nav.tabs a[href="#ts-01"]').click();
    await page.locator('main[data-page="ts-01"]').waitFor();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="ts-02"]').waitFor();
    await page.locator("#menu").click();
    await page.locator('[data-course="python"]').click();
    await page.locator('main[data-page="py-02"]').waitFor();
    await page.locator("#menu").click();
    await page.locator("input").fill("C# edit command");
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="cs-04b"]').waitFor();
    assert.match(await page.locator("article pre").first().innerText(), /AfterEdit/);
    await page.locator("article a[data-source]").first().click();
    await page.locator("dialog[open] pre code").waitFor();
    await page.locator("#close").click();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="cs-04c"]').waitFor();
    await page.locator("#menu").click();
    await page.locator("input").fill("C# sync");
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="cs-13"]').waitFor();
    await page.locator('nav.tabs a[href="#py-13"]').click();
    await page.locator('main[data-page="py-13"]').waitFor();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="py-13b"]').waitFor();
    await page.locator("#menu").click();
    assert.ok(await page.locator('aside a[aria-current="page"]').evaluate(a =>
        a.getBoundingClientRect().bottom <= innerHeight && a.getBoundingClientRect().top >= 60));
    await page.locator("#menu").click();

    await page.setViewportSize({width: 1280, height: 850});
    await page.locator("input").fill("Python undo");
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="py-04"]').waitFor();
    await page.locator('nav.tabs a[href="#04"]').click();
    await page.locator('main[data-page="04"]').waitFor();
    await page.locator('aside a[href="#03b"]').click();
    await page.locator('main[data-page="03b"]').waitFor();
    await page.locator("input").fill("review");
    assert.equal(await page.locator("aside a:visible").count(), 2);
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="03c"]').waitFor();
    assert.match(await page.locator("article").innerText(), /A fresh look: quotedAuthor/);
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="03d"]').waitFor();
    assert.match(await page.locator("article").innerText(), /Lin: \[authors, quotedAuthor\]/);
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="java-03c"]').waitFor();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="04"]').waitFor();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="04b"]').waitFor();
    await page.locator("footer a").last().click();
    await page.locator('main[data-page="java-04c"]').waitFor();
    await page.locator('aside a[href="#03d"]').click();
    await page.locator('main[data-page="03d"]').waitFor();
    for (const lang of Object.keys(courses)) {
        const key = route(lang, "08b");
        await page.locator(`nav.tabs a[href="#${key}"]`).click();
        await page.locator(`main[data-page="${key}"]`).waitFor();
        assert.match(await page.locator("article").innerText(), /Lin: \[authors, quotedAuthor\]/);
        await page.locator("input").fill("index");
        const matches = page.locator("aside a:visible");
        assert.deepEqual(await matches.evaluateAll(as => as.map(a => a.hash)), ["#" + key]);
        await page.locator("input").fill("");
    }
    await page.locator("input").fill("Java index");
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="03d"]').waitFor();

    await page.locator("input").fill("stock");
    await page.locator("input").press("Enter");
    await page.locator('main[data-page="18b"]').waitFor();
    assert.ok(await page.locator("details").evaluate(group => group.open));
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
