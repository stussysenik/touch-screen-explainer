function setStage(next, announce) {
  stage = next;
  wrap.dataset.stage = String(stage);
  tabs.forEach((tab, index) => tab.setAttribute("aria-pressed", String(index === stage)));
  plainEl.textContent = STAGES[stage].plain;
  preciseEl.textContent = STAGES[stage].precise;
  if (announce) status.textContent = "Step " + (stage + 1) + ": " + STAGES[stage].name;
  tour = { steps: scripts[stage], index: 0, wait: 0.7 };
}
function takeOver() {
  if (touring) { touring = false; setStage(stage, false); }
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { if (still.matches) return; touring = true; setStage(stage, false); run(); }, 9000);
}
function clearHit() {
  if (hitNode) hitNode.removeAttribute("data-hit");
  hitNode = null;
  hitKey = "";
}
function beginTap(hold) {
  taps++;
  down = true;
  holdLeft = hold;
  pendingTap = 0;
  tgt.dz = DZ_TOUCH;
}
function startCal() {
  calT = 1.5;
  status.textContent = "Self-calibrating the meter.";
}
function tourStep(dt) {
  if (!tour) return;
  tour.wait -= dt;
  if (tour.wait > 0) return;
  const step = tour.steps[tour.index];
  if (!step) { setStage((stage + 1) % STAGES.length, false); return; }
  tour.index++;
  if (step.to) { tgt.x = step.to[0]; tgt.y = step.to[1]; tour.wait = 0; }
  else if (step.wait !== undefined) tour.wait = step.wait;
  else if (step.tap !== undefined) { beginTap(step.tap); tour.wait = step.tap + 0.2; }
  else if (step.cal) { startCal(); tour.wait = 0.1; }
  else tour.wait = 0.1;
}
function tick(now) {
  const dt = prev ? Math.min((now - prev) / 1000, 1 / 30) : 1 / 60;
  prev = now;
  if (touring) tourStep(dt);
  if (pendingTap && Math.hypot(tgt.x - fx, tgt.y - fy) < 1.4) beginTap(0.45);
  fx += (tgt.x - fx) * Math.min(1, dt / 0.18);
  fy += (tgt.y - fy) * Math.min(1, dt / 0.18);
  dz += (tgt.dz - dz) * Math.min(1, dt / (down ? 0.055 : 0.13));
  if (down) {
    holdLeft -= dt;
    if (holdLeft <= 0) { down = false; tgt.dz = DZ_HOVER; clearHit(); }
  }
  bridge.setAttribute("transform", translateAlong(P, [0, fy - FY, 0]));
  carriage.setAttribute("transform", translateAlong(P, [fx, 0, dz]));
  strap.setAttribute("d", strapPath(fx, fy, dz));
  if (!still.matches) sweep += dt;
  const row = still.matches ? 3 : Math.floor((sweep / (SWEEP / rows.length)) % rows.length);
  if (row !== rowLit) {
    if (rowLit >= 0) rows[rowLit].removeAttribute("data-scan");
    rows[row].setAttribute("data-scan", "");
    rowLit = row;
    pulseUntil = now + 130;
  }
  led.style.opacity = now < pulseUntil ? "1" : "0.22";
  glow.style.opacity = now < pulseUntil ? "0.4" : "0.08";
  const touching = down && dz < 8;
  let target = REST + 0.004 * Math.sin(sweep * 1.3);
  if (touching) {
    for (let index = 1; index < COLS.length; index++) if (Math.abs(fx - COLS[index]) < Math.abs(fx - COLS[c])) c = index;
    for (let index = 1; index < ROWS_Y.length; index++) if (Math.abs(fy - ROWS_Y[index]) < Math.abs(fy - ROWS_Y[r])) r = index;
    const key = c + ":" + r;
    if (key !== hitKey) {
      clearHit();
      hitKey = key;
      hitNode = rows[r].querySelector('[data-col="' + c + '"]');
      if (hitNode) hitNode.setAttribute("data-hit", "");
      status.textContent = "Touched column " + (c + 1) + ", row " + (r + 1) + ".";
    }
    target = REST - (0.12 + 0.04 * hash(c * 17.3 + r * 5.7 + taps * 2.1));
  } else {
    c = 0;
    r = 3;
  }
  if (calT > 0) {
    calT -= dt;
    const phase = 1 - Math.max(0, calT) / 1.5;
    const tri = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
    target = REST + (FULL - REST) * tri * tri * (3 - 2 * tri);
  }
  cap += (target - cap) * Math.min(1, dt / 0.09);
  const tilt = touching ? 0.9 * DEG * Math.sin(now / 26) : 0;
  const angle = angleFor(cap) + tilt;
  needle.setAttribute("d", pathOf([fp(angle + Math.PI, 2.4), fp(angle, NEEDLE_LEN)]));
  const line = calT > 0
    ? "self-cal · " + cap.toFixed(2) + " pF"
    : touching
      ? "C" + (c + 1) + " R" + (r + 1) + " · ΔC " + (REST - target).toFixed(2) + " pF"
      : "scan R" + (row + 1) + "/7 · 122 Hz";
  if (readout.textContent !== line) readout.textContent = line;
  frame = visible ? requestAnimationFrame(tick) : 0;
}
function run() { if (!frame && visible) { prev = 0; frame = requestAnimationFrame(tick); } }

stageEl.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key;
  if (key === "Tab") return;
  takeOver();
  if (key === " ") { event.preventDefault(); beginTap(0.5); return; }
  if (key === "Enter") { event.preventDefault(); startCal(); return; }
  const step = Number(key);
  if (step >= 1 && step <= STAGES.length) { event.preventDefault(); setStage(step - 1, true); }
});
tabs.forEach((tab) => tab.addEventListener("click", () => {
  takeOver();
  setStage(Number(tab.dataset.step), true);
  stageEl.focus({ preventScroll: true });
}));
svg.addEventListener("pointerdown", (event) => {
  const box = svg.getBoundingClientRect();
  const vx = ((event.clientX - box.left) / box.width) * WIDTH;
  const vy = ((event.clientY - box.top) / box.height) * HEIGHT;
  const plan = toPlan(vx, vy);
  const px = plan[0];
  const py = plan[1];
  if (px > 118 && py > 38) { takeOver(); startCal(); return; }
  if (px < -84 || px > 84 || py < -45 || py > 45) return;
  takeOver();
  tgt.x = clamp(px, -${SWEEP_X}, ${SWEEP_X});
  tgt.y = clamp(py, -${SWEEP_Y}, ${SWEEP_Y});
  pendingTap = 1;
  stageEl.focus({ preventScroll: true });
});
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stageEl);
setStage(0, false);
bridge.setAttribute("transform", translateAlong(P, [0, fy - FY, 0]));
carriage.setAttribute("transform", translateAlong(P, [fx, 0, dz]));
strap.setAttribute("d", strapPath(fx, fy, dz));
needle.setAttribute("d", pathOf([fp(angleFor(REST) + Math.PI, 2.4), fp(angleFor(REST), NEEDLE_LEN)]));
readout.textContent = "scan R4/7 · 122 Hz";
`;

const plateCard = k.plateHtml({
  fig: "Fig 1",
  title: "Touch panel",
  hint: "Press 1–4 · tap the film · Space to touch",
  readout: "idle · 0.42 pF · scan 122 Hz",
  keys: [
    { mark: "lit", label: "Fingertip: grounded like your hand — it talks to the panel by capacitance" },
    { mark: "raised", label: "Gantry: carries the fingertip anywhere over the film" },
    { mark: "dotted", label: "ITO rows and columns: the see-through touch grid" },
    { mark: "edge", label: "pF meter: shows the tiny dip one touch makes" },
  ],
  caption:
    "A capacitive touch panel on a test bench. A grounded robot fingertip rides an XY gantry over the film, standing in for your finger; a controller scans the transparent ITO grid 122 times a second while a pF meter watches one node's capacitance. Press 1–4 to follow the story from finger to coordinate, tap the film to touch it yourself, or press Space.",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="Touch panel. Tap the film with the gantry fingertip; keys 1 to 4 walk through how a touch becomes a coordinate.">${svg}<span class="tp-sr" role="status" aria-live="polite" data-status></span></div>`,
});

const body = `<div class="tp-wrap" data-stage="0">${css}${plateCard}${stagesHtml}</div>`;
const name = theme === "light" ? "touch-panel-light.html" : "touch-panel.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "Touch panel — how a touch becomes a coordinate", theme, body, script: kitScript() + live }));
console.log("wrote", name);
