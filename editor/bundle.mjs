import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";

const result = await build({entryPoints: ["app.ts"], bundle: true, minify: true,
    platform: "browser", target: "es2022", write: false});
const html = (await readFile("index.html", "utf8"))
    .replace("/* styles */", await readFile("style.css", "utf8"))
    .replace("/* app */", () => result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"));
await mkdir("build", {recursive: true});
await writeFile("build/index.html", html);
