const live = `
const P = ${JSON.stringify(P)};
const COLS = ${JSON.stringify(COL_JSON)};
const ROWS_Y = ${JSON.stringify(ROW_JSON)};
const FY = ${FY};
const CARRIAGE_TOP = ${CARRIAGE_TOP};
const POST_AT = ${JSON.stringify([POST[0], POST[1], 44.6])};
const METER_X = ${METER.x};
const FACE_AT = ${FACE_Y};
const PIVOT_Z = ${PIVOT_Z};
const WIDTH = ${WIDTH};
const HEIGHT = ${HEIGHT};
const INK = ${INK};
const DZ_TOUCH = ${DZ_TOUCH};
const DZ_HOVER = ${DZ_HOVER};
const REST = ${REST_C};
const FULL = ${FULL_C};
const NEEDLE_LEN = ${NEEDLE_LEN};
const SWEEP = 0.9;
const STAGES = ${JSON.stringify(STAGES.map((stage) => ({ name: stage.name, plain: stage.plain, precise: stage.precise })))};

const at = (point) => iso(point, P);
const wrap = document.querySelector(".tp-wrap");
const stageEl = document.querySelector(".iso-stage");
const svg = stageEl.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const status = document.querySelector("[data-status]");
const plainEl = document.querySelector("[data-plain]");
const preciseEl = document.querySelector("[data-precise]");
const tabs = Array.from(document.querySelectorAll(".tp-tab"));
const bridge = svg.querySelector('[data-part="bridge"]');
const carriage = svg.querySelector('[data-part="carriage"]');
const strap = svg.querySelector('[data-part="strap"]');
const needle = svg.querySelector('[data-part="needle"]');
const led = svg.querySelector('[data-part="led"]');
const glow = svg.querySelector('[data-part="glow"]');
const rows = Array.from(svg.querySelectorAll(".tp-row"));
const still = matchMedia("(prefers-reduced-motion: reduce)");
const DEG = Math.PI / 180;

const O = at([0, 0, INK]);
const AX = at([1, 0, INK]);
const AY = at([0, 1, INK]);
const ux = AX[0] - O[0];
const uy = AX[1] - O[1];
const vx = AY[0] - O[0];
const vy = AY[1] - O[1];
const det = ux * vy - uy * vx;
function toPlan(x, y) {
  const dx = x - O[0];
  const dy = y - O[1];
  return [(dx * vy - dy * vx) / det, (dy * ux - dx * uy) / det];
}

const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
const hash = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
const fp = (angle, radius) => at([METER_X + Math.cos(angle) * radius, FACE_AT, PIVOT_Z + Math.sin(angle) * radius]);
const angleFor = (cap) => (145 - 110 * (cap / FULL)) * DEG;
const strapPath = (fx, fy, dz) => {
  const p0 = at([fx, fy - FY, CARRIAGE_TOP + dz]);
  const p3 = at(POST_AT);
  const dx = p3[0] - p0[0];
  const dy = p3[1] - p0[1];
  return pathOf([p0, [p0[0] + dx * 0.35, p0[1] + dy * 0.35 + 6], [p0[0] + dx * 0.7, p0[1] + dy * 0.7 + 7.5], p3]);
};
const scripts = [
  [{ to: [COLS[3], ROWS_Y[2]] }, { wait: 0.7 }, { tap: 0.45 }, { wait: 1.1 }, { tap: 0.45 }, { wait: 1.0 }],
  [{ to: [COLS[0], ROWS_Y[5]] }, { wait: 0.6 }, { tap: 0.5 }, { wait: 1.4 }],
  [{ to: [COLS[6], ROWS_Y[1]] }, { wait: 2.0 }, { tap: 0.4 }, { wait: 1.0 }],
  [{ to: [COLS[4], ROWS_Y[3]] }, { wait: 0.5 }, { tap: 2.2 }, { wait: 0.8 }, { cal: true }, { wait: 1.7 }],
];

let fx = COLS[4];
let fy = ROWS_Y[3];
let dz = DZ_HOVER;
const tgt = { x: fx, y: fy, dz: DZ_HOVER };
let taps = 0;
let down = false;
let holdLeft = 0;
let pendingTap = 0;
let cap = REST;
let calT = 0;
let sweep = 0;
let rowLit = -1;
let pulseUntil = 0;
let stage = 0;
let touring = !still.matches;
let tour = null;
let idleTimer = 0;
let frame = 0;
let prev = 0;
let visible = false;
let c = 0;
let r = 0;
let hitNode = null;
let hitKey = "";
