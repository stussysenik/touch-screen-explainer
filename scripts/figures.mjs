#!/usr/bin/env node
// Build both figures (dark + light) and stage artifacts + captures into public/.
import { readdirSync, readFileSync, writeFileSync, cpSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const FIGS = [
  { dir: "touch-panel", outputs: ["touch-panel.html", "touch-panel-light.html"] },
  { dir: "eink-page", outputs: ["eink-panel.html", "eink-panel-light.html"] },
];

const stages = {
  figures: join(ROOT, "public", "figures"),
  shots: join(ROOT, "public", "shots"),
};
for (const dir of Object.values(stages)) mkdirSync(dir, { recursive: true });

for (const { dir, outputs } of FIGS) {
  const here = join(ROOT, dir);
  const parts = readdirSync(here).filter((n) => /^part-0\d\.mjs$/.test(n)).sort();
  writeFileSync(join(here, "build.mjs"), parts.map((p) => readFileSync(join(here, p))).join(""));
  for (const args of [[], ["--light"]]) {
    const run = spawnSync(process.execPath, ["build.mjs", ...args], { cwd: here, stdio: "inherit" });
    if (run.status !== 0) process.exit(run.status ?? 1);
  }
  for (const file of outputs) cpSync(join(here, file), join(stages.figures, file));
}

for (const name of readdirSync(join(ROOT, "shots"))) {
  if (name.endsWith(".png")) cpSync(join(ROOT, "shots", name), join(stages.shots, name));
}
console.log(`[figures] staged ${FIGS.length * 2} artifacts + captures into public/`);
