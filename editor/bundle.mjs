import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";

const read = path => readFile(path, "utf8");
const template = (await read("index.html")).replace("<!-- privacy -->", await read("../config/privacy.html"));
const css = await read("style.css");
const source = await read("mapping.ts");
const rules = source.slice(source.indexOf("export function connectModels")).trimEnd();
const panel = (await read("sync.html")).replace("<!-- rules -->", () =>
    rules.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"));

for (const sync of [false, true]) {
    const result = await build({entryPoints:["app.ts"], bundle:true, minify:true, platform:"browser",
        target:"es2022", write:false, define: { SYNC_DEMO: String(sync) }});
    const page = sync ? template.replaceAll("VMF Flow", "VMF Sync")
        .replace("Diagram editor", "Workflow and task board")
        .replace("#ts-04", "#ts-13")
        .replace("<span>Save</span>", "<span>Save diagram</span>")
        .replace("<!-- sync -->", () => panel) : template;
    const html = page.replace("/* styles */", sync ? css + "\n" + await read("sync.css") : css)
        .replace("/* app */", () => result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"));
    const dir = sync ? "build/sync" : "build";
    await mkdir(dir, {recursive:true});
    await writeFile(dir + "/index.html", html);
}
