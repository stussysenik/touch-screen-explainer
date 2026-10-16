const live = `
const P = ${JSON.stringify(P)};
const INK_TOP = ${INK_TOP};
const WIDTH = ${WIDTH};
const HEIGHT = ${HEIGHT};
const DIGIT_X = ${JSON.stringify(DIGIT_X)};
const SEG_ORDER = ${JSON.stringify(SEG_ORDER)};
const SEG_MAP = ${JSON.stringify(SEG_MAP)};
const CELL_AT = ${JSON.stringify(CELL_AT)};
const ROCKER = ${JSON.stringify(ROCKER)};
const BOX = ${JSON.stringify(BOX)};
const BUTTON = ${JSON.stringify(BUTTON)};
const D_TOP = ${D_TOP};
const SEG_LOCAL = ${JSON.stringify(SEG_LOCAL)};
const STAGES = ${JSON.stringify(STAGES)};

const wrap = document.querySelector(".ep-wrap");
const stageEl = document.querySelector(".iso-stage");
const svg = stageEl.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const status = document.querySelector("[data-status]");
const plainEl = document.querySelector("[data-plain]");
const preciseEl = document.querySelector("[data-precise]");
const tabs = Array.from(document.querySelectorAll(".ep-tab"));
const led = svg.querySelector('[data-part="led"]');
const ledglow = svg.querySelector('[data-part="ledglow"]');
const button = svg.querySelector('[data-part="button"]');
const segEls = new Map();
svg.querySelectorAll(".ep-seg").forEach((el) => segEls.set(el.getAttribute("data-d") + el.getAttribute("data-s"), el));
const balls = Array.from(svg.querySelectorAll(".ep-ball[data-cell]"));
const still = matchMedia("(prefers-reduced-motion: reduce)");

const O0 = iso([0, 0, 0], P);
const Ax0 = iso([1, 0, 0], P);
const Ay0 = iso([0, 1, 0], P);
const Z1 = iso([0, 0, 1], P);
const ux = Ax0[0] - O0[0];
const uy = Ax0[1] - O0[1];
const vx = Ay0[0] - O0[0];
const vy = Ay0[1] - O0[1];
const det = ux * vy - uy * vx;
const mzx = Z1[0] - O0[0];
const mzy = Z1[1] - O0[1];
function planAt(x, y, z) {
  const dx = x - mzx * z - O0[0];
  const dy = y - mzy * z - O0[1];
  return [(dx * vy - dy * vx) / det, (dy * ux - dx * uy) / det];
}

const hash = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
let time = [0, 7, 4, 5];
let power = true;
let stage = 0;
let touring = !still.matches;
let tour = null;
let idleTimer = 0;
let frame = 0;
let prev = 0;
let visible = false;
let flash = null;
let paint = null;
let partial = null;
let message = "";
let messageUntil = 0;

const segOf = (digit, seg) => segEls.get(String(digit) + seg);
function setSeg(digit, seg, on) {
  const el = segOf(digit, seg);
  if (!el) return;
  if (on) el.setAttribute("data-on", "");
  else el.removeAttribute("data-on");
}
function paintDigit(digit, ch) {
  const spec = SEG_MAP[ch] || "";
  SEG_ORDER.forEach((seg) => setSeg(digit, seg, spec.includes(seg)));
}
const paintAll = () => DIGIT_X.forEach((_, digit) => paintDigit(digit, time[digit]));
function flipBalls(seed) {
  if (still.matches) return;
  balls.forEach((ball, index) => {
    if (hash(seed * 7.3 + index * 1.7) > 0.55) ball.setAttribute("data-b", ball.getAttribute("data-b") === "1" ? "0" : "1");
  });
}
function advanceTime() {
  const minutes = (time[2] * 10 + time[3] + 1) % 60;
  time[2] = Math.floor(minutes / 10);
  time[3] = minutes % 10;
}
const timeText = () => "07:" + time[2] + time[3];
function say(text, ms) {
  message = text;
  messageUntil = performance.now() + (ms || 2400);
  status.textContent = text;
}
function cancelActivity() {
  paint = null;
  flash = null;
  partial = null;
  wrap.removeAttribute("data-flash");
}
function startPaintWave() {
  if (!power) return;
  cancelActivity();
  DIGIT_X.forEach((_, digit) => SEG_ORDER.forEach((seg) => setSeg(digit, seg, false)));
  if (still.matches) { paintAll(); return; }
  paint = { queue: [], done: 0, t: 0 };
  DIGIT_X.forEach((_, digit) => {
    SEG_ORDER.forEach((seg) => {
      if ((SEG_MAP[time[digit]] || "").includes(seg)) paint.queue.push([digit, seg]);
    });
  });
}
function startFull() {
  if (!power) { say("no power — nothing moves"); return; }
  cancelActivity();
  advanceTime();
  if (still.matches) { paintAll(); say("fresh paint · " + timeText()); return; }
  flash = { phase: 0, t: 0 };
}
function startPartial() {
  if (!power) { say("no power — nothing moves"); return; }
  cancelActivity();
  const before = time.slice();
  advanceTime();
  const changed = [];
  for (let digit = 0; digit < 4; digit++) if (before[digit] !== time[digit]) changed.push(digit);
  if (still.matches) { changed.forEach((digit) => paintDigit(digit, time[digit])); say("partial · no flash · " + timeText()); return; }
  partial = { digits: changed, t: 0 };
}
const scripts = [
  [{ wait: 0.5 }, { balls: 1 }, { wait: 0.55 }, { balls: 2 }, { wait: 0.55 }, { balls: 3 }, { wait: 0.6 }],
  [{ wait: 0.4 }, { paint: true }, { wait: 4.6 }],
  [{ wait: 0.5 }, { power: false }, { wait: 2.4 }, { power: true }, { wait: 1.0 }],
  [{ wait: 0.4 }, { full: true }, { wait: 3.6 }, { partial: true }, { wait: 1.2 }],
];
function tourStep(dt) {
  if (!tour) return;
  tour.wait -= dt;
  if (tour.wait > 0) return;
  const step = tour.steps[tour.index];
  if (!step) { setStage((stage + 1) % STAGES.length, false); return; }
  tour.index++;
  if (step.wait !== undefined) tour.wait = step.wait;
  else if (step.balls !== undefined) { flipBalls(step.balls); tour.wait = 0.1; }
  else if (step.paint) { startPaintWave(); tour.wait = 0.1; }
  else if (step.full) { startFull(); tour.wait = 0.1; }
  else if (step.partial) { startPartial(); tour.wait = 0.1; }
  else if (step.power !== undefined) { setPower(step.power); tour.wait = 0.1; }
  else tour.wait = 0.1;
}
