import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";

const read = path => readFile(path, "utf8");
const template = (await read("index.html")).replace("<!-- privacy -->", await read("../config/privacy.html"));
const css = await read("style.css");
const source = await read("mapping.ts");
const rules = source.slice(source.indexOf("export function connectModels")).trimEnd();
const panel = (await read("sync.html")).replace("<!-- rules -->", () =>
    rules.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"));

for (const variant of ["flow", "sync", "replay"]) {
    const sync = variant === "sync", replay = variant === "replay";
    const result = await build({entryPoints:["app.ts"], bundle:true, minify:true, platform:"browser",
        target:"es2022", write:false, define: { SYNC_DEMO: String(sync), REPLAY_DEMO: String(replay) }});
    const page = sync ? template.replaceAll("VMF Flow", "VMF Sync")
        .replace("Diagram editor", "Workflow and task board")
        .replace("#ts-04", "#ts-13")
        .replace("<span>Save</span>", "<span>Save diagram</span>")
        .replace("<!-- demo -->", () => panel) : replay ? template.replaceAll("VMF Flow", "VMF Replay")
        .replace("Diagram editor", "Diagram recording and playback")
        .replace("#ts-04", "#ts-11")
        .replace("Open a JSON diagram", "Open a diagram or recording")
        .replace("<span>Save</span>", "<span>Save diagram</span>")
        .replace("<!-- demo -->", await read("replay.html")) : template;
    const html = page.replace("/* styles */", variant === "flow" ? css : css + "\n" + await read(variant + ".css"))
        .replace("/* app */", () => result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"));
    const dir = variant === "flow" ? "build" : "build/" + variant;
    await mkdir(dir, {recursive:true});
    await writeFile(dir + "/index.html", html);
}
