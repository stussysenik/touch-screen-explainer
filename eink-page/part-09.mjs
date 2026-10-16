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
function setPower(on) {
  power = on;
  wrap.dataset.power = on ? "on" : "off";
  if (!on) cancelActivity();
  say(on ? "power on — it never forgot" : "power off — the image stays");
}
function run() { if (!frame && visible) { prev = 0; frame = requestAnimationFrame(tick); } }

function tick(now) {
  const dt = prev ? Math.min((now - prev) / 1000, 1 / 30) : 1 / 60;
  prev = now;
  if (touring) tourStep(dt);
  if (paint) {
    paint.t -= dt;
    if (paint.t <= 0 && paint.done < paint.queue.length) {
      const [digit, seg] = paint.queue[paint.done];
      setSeg(digit, seg, true);
      if (paint.done % 4 === 0) flipBalls(paint.done + 1);
      paint.done++;
      paint.t = 0.11;
    }
    if (paint.done >= paint.queue.length) { paint = null; say("painted · " + timeText()); }
  }
  if (flash) {
    flash.t -= dt;
    if (flash.t <= 0) {
      flash.phase++;
      if (flash.phase > 4) {
        wrap.removeAttribute("data-flash");
        paintAll();
        flipBalls(3);
        flash = null;
        say("full refresh · flash ×2 · " + timeText());
      } else {
        wrap.setAttribute("data-flash", flash.phase % 2 === 1 ? "1" : "2");
        flash.t = 0.16;
      }
    }
  }
  if (partial) {
    partial.t += dt;
    if (partial.t < 0.09) {
      partial.digits.forEach((digit) => SEG_ORDER.forEach((seg) => setSeg(digit, seg, true)));
    } else if (partial.t < 0.26) {
      partial.digits.forEach((digit) => paintDigit(digit, time[digit]));
    } else {
      flipBalls(2);
      const count = partial.digits.length;
      partial = null;
      say("partial · " + count + " patch" + (count > 1 ? "es" : "") + " · no flash · " + timeText());
    }
  }
  const busy = !!(paint || flash || partial);
  if (power) {
    led.style.opacity = busy ? (Math.floor(now / 150) % 2 ? "0.3" : "1") : "0.85";
    ledglow.style.opacity = busy ? "0.3" : "0.1";
  } else {
    led.style.opacity = "0.08";
    ledglow.style.opacity = "0";
  }
  let line;
  if (message && now < messageUntil) line = message;
  else if (flash) line = "clearing · flash " + Math.min(flash.phase + 1, 4) + "/4";
  else if (partial) line = "partial · one patch";
  else if (paint) line = "painting · patch " + Math.min(paint.done + 1, paint.queue.length) + "/" + paint.queue.length;
  else if (!power) line = "power off — image stays";
  else line = timeText() + " · power on";
  if (readout.textContent !== line) readout.textContent = line;
  frame = visible ? requestAnimationFrame(tick) : 0;
}

stageEl.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key;
  if (key === "Tab") return;
  takeOver();
  if (key === " ") { event.preventDefault(); startPartial(); return; }
  if (key === "Enter") { event.preventDefault(); startFull(); return; }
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
  const px = ((event.clientX - box.left) / box.width) * WIDTH;
  const py = ((event.clientY - box.top) / box.height) * HEIGHT;
  const inRect = (planX, planY, plan, margin) =>
    planX > plan.x - margin && planX < plan.x + plan.w + margin && planY > plan.y - margin && planY < plan.y + plan.d + margin;
  const rock = planAt(px, py, 36.6);
  if (inRect(rock[0], rock[1], ROCKER, 2)) { takeOver(); setPower(!power); stageEl.focus({ preventScroll: true }); return; }
  const press = planAt(px, py, 38);
  if (Math.hypot(press[0] - BUTTON[0], press[1] - BUTTON[1]) < 9) { takeOver(); startFull(); stageEl.focus({ preventScroll: true }); return; }
  const seg = planAt(px, py, INK_TOP + 0.06);
  for (let digit = 0; digit < DIGIT_X.length; digit++) {
    for (const segName of SEG_ORDER) {
      const [sx, sy, sw, sd] = SEG_LOCAL[segName];
      if (inRect(seg[0], seg[1], { x: DIGIT_X[digit] + sx, y: D_TOP + sy, w: sw, d: sd }, 1)) {
        const el = segOf(digit, segName);
        takeOver();
        if (el.hasAttribute("data-on")) el.removeAttribute("data-on");
        else el.setAttribute("data-on", "");
        say("patch " + (digit + 1) + segName + " · painted by hand");
        stageEl.focus({ preventScroll: true });
        return;
      }
    }
  }
  for (const [cx, cy] of CELL_AT) {
    if (Math.hypot(seg[0] - cx, seg[1] - cy) < 4) { takeOver(); flipBalls(Math.floor(performance.now() % 97)); say("tank shaken"); stageEl.focus({ preventScroll: true }); return; }
  }
});
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stageEl);
setStage(0, false);
paintAll();
readout.textContent = "07:45 · power on";
`;

const plateCard = k.plateHtml({
  fig: "Fig 2",
  title: "E-ink panel",
  hint: "Press 1–4 · Space partial · Enter full",
  readout: "07:45 · power on",
  keys: [
    { mark: "lit", label: "Pigment beads: the field decides which colour faces the glass" },
    { mark: "raised", label: "The stack: glass, the fluid of beads, and the electrode layer below" },
    { mark: "dotted", label: "Pixel electrodes: one charge pad per tank, driven by the backplane" },
    { mark: "edge", label: "The corner window: a clean cut through the layers" },
  ],
  caption:
    "An e-ink panel on a test bench. A controller board drives the pixel grid while the corner window shows what one pixel is made of: a microcapsule of black and white pigment resting in fluid. Press 1–4 to follow the story, Space for a partial update, Enter for a full refresh, or click the power switch — the picture stays even with the power off.",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="E-ink panel. Press 1 to 4 to walk through how the picture is painted and why it stays without power.">${svg}<span class="ep-sr" role="status" aria-live="polite" data-status></span></div>`,
});

const body = `<div class="ep-wrap" data-stage="0" data-power="on">${css}${plateCard}${stagesHtml}</div>`;
const name = theme === "light" ? "eink-panel-light.html" : "eink-panel.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "E-ink panel — why the picture stays", theme, body, script: kitScript() + live }));
console.log("wrote", name);
