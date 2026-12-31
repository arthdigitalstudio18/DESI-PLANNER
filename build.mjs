import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const out = await build({ entryPoints: ["src/main.tsx"], bundle: true, minify: true, write: false, jsx: "automatic",
  loader: { ".webp": "dataurl" }, define: { "process.env.NODE_ENV": '"production"' } });
const raw = readFileSync("src/index.css", "utf8");
const font = raw.match(/@import url\('([^']+)'\);/)[1];
writeFileSync(".tmp.css", raw.replace(/@import url\([^\n]+\n/, ""));
const css = execSync("npx tailwindcss -c tailwind.config.js -i .tmp.css --minify").toString();
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
writeFileSync("index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Desi Royalcore 2027 Planner</title><meta name="theme-color" content="#4A1022">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><link rel="stylesheet" href="${font}">
<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
// New build = new cache name, so installed apps pick up updates.
writeFileSync("sw.js", readFileSync("sw.template.js", "utf8").replace("BUILD", Date.now()));
