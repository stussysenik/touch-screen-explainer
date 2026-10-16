#!/usr/bin/env node
// Zero-dependency viewer: static server + landing page + rebuild watcher.
// Usage: node scripts/view.mjs [host] [port]   (default 127.0.0.1:4173)
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, statSync, watch, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const HOST = process.argv[2] || "127.0.0.1";
const PORT = Number(process.argv[3]) || 4173;

const FIGS = [
  { dir: "touch-panel", file: "touch-panel.html", shot: "touch-dark.png" },
  { dir: "touch-panel", file: "touch-panel-light.html", shot: "touch-light.png" },
  { dir: "eink-page", file: "eink-panel.html", shot: "eink-dark.png" },
  { dir: "eink-page", file: "eink-panel-light.html", shot: "eink-light.png" },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};

function stamp() {
  let t = 0;
  for (const dir of new Set(FIGS.map((f) => f.dir))) {
    for (const name of readdirSync(join(ROOT, dir))) {
      if (!/\.(mjs|html)$/.test(name)) continue;
      t = Math.max(t, statSync(join(ROOT, dir, name)).mtimeMs);
    }
  }
  return Math.round(t);
}

function title(ref) {
  const html = readFileSync(join(ROOT, ref), "utf8").slice(0, 4096);
  return html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() || ref;
}

const RELOAD = (s) =>
  `<script>const stamp=${s};setInterval(()=>{fetch("/__stamp").then(r=>r.json())` +
  `.then(j=>{if(j.stamp!==stamp&&j.stamp>0)location.reload()}).catch(()=>{})},1200)` +
  `</script>`;

function landing(current) {
  const cards = FIGS.map((f) => {
    const href = `/${f.dir}/${f.file}`;
    const t = title(`${f.dir}/${f.file}`);
    const light = f.file.includes("light");
    return `  <a class="card" href="${href}">
    <img loading="lazy" src="/shots/${f.shot}" alt="">
    <div class="row"><h2>${t}</h2><span class="badge">${light ? "paper" : "dark"}</span></div>
    <p class="path">${f.dir}/${f.file}</p>
  </a>`;
  });
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>touch-screen-explainer — figures</title>
<style>
  :root { color-scheme: dark }
  body { font-family: system-ui, sans-serif; background: #101014; color: #e8e8ec;
         margin: 0; padding: 48px 24px 64px }
  main { max-width: 1040px; margin: 0 auto }
  h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.01em; margin: 0 0 6px }
  .sub { color: #9a9aa4; font-size: 14px; margin: 0 0 28px }
  .sub code { background: #1c1c22; padding: 1px 6px; border-radius: 5px; font-size: 12.5px }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px }
  @media (max-width: 760px) { .grid { grid-template-columns: 1fr } }
  .card { display: block; text-decoration: none; color: inherit; background: #17171c;
          border: 1px solid #26262e; border-radius: 12px; overflow: hidden;
          transition: border-color .15s }
  .card:hover { border-color: #4a4a58 }
  .card img { display: block; width: 100%; border-bottom: 1px solid #26262e }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 8px;
         padding: 12px 14px 2px }
  h2 { font-size: 15px; font-weight: 600; margin: 0 }
  .badge { font-size: 11px; color: #9a9aa4; border: 1px solid #2e2e38;
           padding: 2px 8px; border-radius: 999px; white-space: nowrap }
  .path { color: #77777f; font-size: 12px; font-family: ui-monospace, monospace;
          padding: 0 14px 14px; margin: 0 }
  .keys { margin-top: 24px; color: #9a9aa4; font-size: 13px; line-height: 1.7 }
  .keys b { color: #e8e8ec; font-weight: 600 }
</style></head><body><main>
<h1>Touch screen / e-ink — two isometric explainers</h1>
<p class="sub">Interactive figures serve as standalone HTML; thumbnails are static captures
(<code>shots/</code>). Edit a <code>part-0*.mjs</code> file and pages rebuild +
auto-reload.</p>
<div class="grid">
${cards.join("\n")}
</div>
<p class="keys"><b>Keys 1–4</b> step through the story · <b>Space / Enter</b> signature action
(tap film / full refresh) · clicking the figure does more — see each page.</p>
${RELOAD(current)}
</main></body></html>`;
}

let building = false;
let queued = null;

function rebuild(dir) {
  if (building) {
    queued = dir;
    return;
  }
  building = true;
  const parts = readdirSync(join(ROOT, dir)).filter((n) => /^part-0\d\.mjs$/.test(n)).sort();
  writeFileSync(join(ROOT, dir, "build.mjs"), parts.map((p) => readFileSync(join(ROOT, dir, p))).join(""));
  const run = (args) =>
    new Promise((done) => {
      spawn(process.execPath, ["build.mjs", ...args], { cwd: join(ROOT, dir), stdio: "inherit" }).on("close", done);
    });
  run([]).then(() => run(["--light"])).then(() => {
    building = false;
    console.log(`[view] rebuilt ${dir}`);
    if (queued) {
      const next = queued;
      queued = null;
      rebuild(next);
    }
  });
}

function watchParts() {
  for (const dir of new Set(FIGS.map((f) => f.dir))) {
    let timer;
    watch(join(ROOT, dir), (_ev, name) => {
      if (!/^part-0\d\.mjs$/.test(name || "")) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        console.log(`[view] change in ${dir} — rebuilding`);
        rebuild(dir);
      }, 150);
    });
  }
}

function htmlWithReload(data) {
  const html = data.toString("utf8");
  if (html.includes("/__stamp")) return html;
  const script = RELOAD(stamp());
  return html.includes("</body>") ? html.replace("</body>", `${script}</body>`) : html + script;
}

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  if (url.pathname === "/__stamp") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ stamp: stamp() }));
    return;
  }
  const ref = url.pathname === "/" ? null : url.pathname;
  if (!ref) {
    res.writeHead(200, { "content-type": MIME[".html"] });
    res.end(landing(stamp()));
    return;
  }
  const file = join(ROOT, decodeURIComponent(ref));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403);
    res.end();
    return;
  }
  try {
    const data = readFileSync(file);
    const type = MIME[extname(file)] || "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(type.startsWith("text/html") ? htmlWithReload(data) : data);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[view] http://${HOST}:${PORT}`);
  watchParts();
});
