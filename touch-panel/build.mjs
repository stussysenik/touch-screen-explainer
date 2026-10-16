import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { kitScript } from "../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 660;
const HEIGHT = 470;

const PLATE = { x: -170, y: -120, w: 340, d: 240, r: 10 };
const PLATE_H = 14;
const FOOT_H = 5;

const FRAME = { x: -92, y: -52, w: 184, d: 104, r: 6 };
const FRAME_H = 8;
const FRAME_TOP = PLATE_H + FRAME_H;
const GLASS = { x: -85, y: -45, w: 170, d: 90, r: 4 };
const GLASS_TOP = 26.5;
const FILM = k.insetPlan(GLASS, 0.6);
const INK = 27.2;

const BUS_W = 3.2;
const COLS = 10;
const ROWS = 7;
const COL_X0 = -81.2;
const COL_X1 = 84.4;
const COL_PITCH = (COL_X1 - COL_X0) / COLS;
const COL_AT = (index) => COL_X0 + COL_PITCH * (index + 0.5);
const ROW_AT = (index) => -36 + index * 12;
const NODE_R = 2.6;
const RAIL_X = 104;
const RAIL_Z = 34.4;
const RAIL_HALF = 58;
const BEAM_X = 116;
const BRIDGE_Z = 36;
const BRIDGE_TOP = 41;
const CARRIAGE_TOP = 47;
const CARRIAGE_Y = 6.5;
const FY = 5.6;
const FINGER_PROFILE = [[0, 1.9], [0.5, 1.9], [6.2, 1.9], [7.4, 2.6], [8.6, 3.4], [9.4, 4.1], [10.2, 4.5, 1], [11, 4.3, 1], [11.7, 3.4, 1], [12.1, 2.3, 1], [12.3, 1.2, 1]];
const FILM_TOP = GLASS_TOP + 0.5;
const TIP_Z = BRIDGE_TOP - FINGER_PROFILE[FINGER_PROFILE.length - 1][0];
const DZ_TOUCH = FILM_TOP + 0.6 - TIP_Z;
const DZ_HOVER = 11;
const SWEEP_X = 76;
const SWEEP_Y = 39;

const BOARD = { x: -166, y: -44, w: 64, d: 88, r: 3 };
const BOARD_TOP = 17;

const METER = { x: 142, y: 52, z: 31, r: 15.5 };
const NEEDLE_LEN = 12.4;
const REST_C = 0.42;
const FULL_C = 1;

const POST = [152, -92];
const SAMPLE = { x: 34, y: 54, w: 52, d: 34, r: 3 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    ...k.boxCorners({ x: -BEAM_X, y: -RAIL_HALF, w: BEAM_X * 2, d: RAIL_HALF * 2 }, 0, 47),
    ...k.boxCorners({ x: METER.x - METER.r, y: METER.y - 11, w: METER.r * 2, d: 22 }, 0, 47),
    ...k.boxCorners({ x: POST[0] - 6, y: POST[1] - 6, w: 12, d: 12 }, 0, 46),
  ],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 45, elevation: 32 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const outOf = (plan, z = INK) => k.planOutline(plan, z, P, 8);
const DEG = Math.PI / 180;
function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", lit: true }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(k.dotsSvg(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const label = { x: -160, y: 64, w: 52, d: 10, r: 1.2 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  out.push(L([34, 26].map((w, i) => k.lineOnTop([label.x + 5, label.y + 3 + i * 3.4], [label.x + 5 + w, label.y + 3 + i * 3.4], 0.8, P)).join(""), { tone: "lo", free: true }));
  out.push(k.dotsSvg([at([label.x + label.w - 4, label.y + label.d / 2, 0.8])], { size: 0.45 }));
  return out.join("");
}

const FACE_Y = METER.y + 0.35;
const PIVOT_Z = METER.z - 5;
const facePoint = (angle, radius) => at([METER.x + Math.cos(angle) * radius, FACE_Y, PIVOT_Z + Math.sin(angle) * radius]);
const angleFor = (cap) => (145 - 110 * (cap / FULL_C)) * DEG;
const needleD = (angle) => k.pathOf([facePoint(angle + Math.PI, 2.4), facePoint(angle, NEEDLE_LEN)]);

function meter() {
  const F = G.frameAlong([METER.x, METER.y, METER.z], [0, -1, 0]);
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: METER.x - 12, y: METER.y - 11, w: 24, d: 12, r: 3 }, PLATE_H, 6, P)}"/>`];
  out.push(S(k.cylinder(METER.x, METER.y - 8, 4.6, PLATE_H, 9, P, 24), { tone: "lo" }));
  out.push(S(k.slabOf({ x: METER.x - 11, y: METER.y - 2, w: 22, d: 7, r: 1.6 }, PLATE_H, 1.6, P, 4), { tone: "lo", crease: "none" }));
  out.push(S(G.disc(1.1, 11, METER.r, F, P), { tone: "mid" }));
  out.push(`<g class="tp-bezel">${S(G.ringBand(-0.7, 0.5, 13.2, METER.r, F, P), { tone: "hi" })}</g>`);
  out.push(S(G.disc(0.5, 1.1, 13.2, F, P), { tone: "lo", crease: "none" }));
  const minor = [];
  const major = [];
  for (let index = 0; index <= 20; index++) {
    const angle = angleFor((index / 20) * FULL_C);
    const big = index % 5 === 0;
    (big ? major : minor).push(k.pathOf([facePoint(angle, big ? 10.6 : 11.4), facePoint(angle, 12.6)]));
  }
  out.push(L(minor.join(""), { tone: "lo" }));
  out.push(L(major.join(""), { tone: "mid" }));
  out.push(`<g transform="${k.sideMatrix([0, FACE_Y], 0, P, "left")}"><text class="iso-face-text" x="${METER.x}" y="${-(PIVOT_Z - 5.4)}" font-size="4.2" text-anchor="middle">pF</text></g>`);
  out.push(`<path class="tp-needle" data-part="needle" d="${needleD(angleFor(REST_C))}"/>`);
  const pivot = at([METER.x, FACE_Y, PIVOT_Z]);
  out.push(`<circle class="tp-cap" cx="${pivot[0].toFixed(2)}" cy="${pivot[1].toFixed(2)}" r="1.5"/>`);
  return out.join("");
}
const rrect = (plan, steps = 4) => k.pathOf(k.roundedPlan(plan, steps), true);

function post() {
  const out = [];
  out.push(S(k.cylinder(POST[0], POST[1], 4.6, PLATE_H, 22, P, 28), { tone: "lo" }));
  out.push(S(k.cylinder(POST[0], POST[1], 5.1, PLATE_H + 22, 2.4, P, 28), { tone: "mid" }));
  out.push(S(G.sphereOf([POST[0], POST[1], 40], 5, P), { tone: "mid" }));
  out.push(k.dotsSvg([at([POST[0], POST[1], 45])], { size: 0.6, tone: "hi" }));
  out.push(L(k.ring(POST[0], POST[1], 3.4, PLATE_H, P, 20), { tone: "faint" }));
  return out.join("");
}

function sample() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SAMPLE, PLATE_H, 9, P)}"/>`];
  out.push(S(k.slabOf(SAMPLE, PLATE_H, 3.6, P, 6, 0.5), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(SAMPLE, 2.2), PLATE_H + 3.6, 1.1, P, 5), { tone: "mid", lit: true, crease: "none" }));
  const nodes = [];
  for (let index = 0; index < 5; index++) {
    const cx = SAMPLE.x + 11 + index * 7.6;
    const cy = SAMPLE.y + SAMPLE.d / 2;
    nodes.push(`<path class="tp-node" d="${k.pathOf([[cx - 1.5, cy], [cx, cy - 1.5], [cx + 1.5, cy], [cx, cy + 1.5]].map(([px, py]) => at([px, py, PLATE_H + 9.4])), true)}"/>`);
  }
  out.push(S(k.slabOf({ x: SAMPLE.x + 4.6, y: SAMPLE.y + 5, w: SAMPLE.w + 1.2, d: SAMPLE.d + 1.2, r: SAMPLE.r }, PLATE_H + 5.8, 3.2, P, 6, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(SAMPLE, 3.4), PLATE_H + 9, P, 4), { tone: "faint" }));
  out.push(L(k.pathOf([at([SAMPLE.x + 11, SAMPLE.y + SAMPLE.d / 2, PLATE_H + 9.4]), at([SAMPLE.x + 41.4, SAMPLE.y + SAMPLE.d / 2, PLATE_H + 9.4])]), { tone: "lo" }));
  out.push(nodes.join(""));
  return out.join("");
}
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, PLATE_H, 6, P)}"/>`];
  out.push(S(k.slabOf(BOARD, PLATE_H, 3, P, 5, 0.7), { tone: "mid" }));
  const BT = k.topMatrix([BOARD.x, BOARD.y], BOARD_TOP + 0.08, P);
  const art = [];
  art.push(L(rrect({ x: 3, y: 3, w: 58, d: 82, r: 1.4 }, 5), { tone: "faint" }));
  out.push(`<g transform="${BT}">${art.join("")}</g>`);
  out.push(S(k.slabOf({ x: BOARD.x + 12, y: BOARD.y + 28, w: 22, d: 26, r: 1.2 }, BOARD_TOP, 3, P, 4), { tone: "mid" }));
  const pins = [];
  for (let index = 0; index < 6; index++) {
    pins.push(L(k.pathOf([[12, 31 + index * 3.6], [8.4, 31 + index * 3.6]]), { tone: "faint" }));
    pins.push(L(k.pathOf([[34, 31 + index * 3.6], [37.6, 31 + index * 3.6]]), { tone: "faint" }));
  }
  out.push(`<g transform="${BT}">${pins.join("")}</g>`);
  out.push(S(k.slabOf({ x: BOARD.x + 55, y: BOARD.y + 30, w: 9, d: 24, r: 1.2 }, BOARD_TOP, 3.4, P, 4), { tone: "lo" }));
  out.push(S(k.slabOf({ x: BOARD.x + 52, y: BOARD.y + 32, w: 4, d: 20, r: 0.6 }, BOARD_TOP, 0.5, P, 3), { tone: "lo", crease: "none" }));
  const feeds = [];
  for (let index = 0; index < 6; index++) {
    feeds.push(L(k.pathOf([[34, 32 + index * 3.4], [56, 33 + index * 2.8]]), { tone: "faint" }));
  }
  out.push(`<g transform="${BT}">${feeds.join("")}</g>`);
  const contacts = [];
  for (let index = 0; index < 8; index++) {
    contacts.push(L(k.pathOf([[55, 33 + index * 2.6], [64, 33 + index * 2.6]]), { tone: "faint" }));
  }
  out.push(`<g transform="${k.topMatrix([BOARD.x, BOARD.y], BOARD_TOP + 3.48, P)}">${contacts.join("")}</g>`);
  const led = at([BOARD.x + 56, BOARD.y + 78, BOARD_TOP + 1]);
  out.push(`<circle class="tp-glow" data-part="glow" cx="${led[0].toFixed(2)}" cy="${led[1].toFixed(2)}" r="2.8"/>`);
  out.push(`<circle class="tp-led" data-part="led" cx="${led[0].toFixed(2)}" cy="${led[1].toFixed(2)}" r="1.15"/>`);
  const vias = [];
  for (const ly of [8, 13, 18, 23, 28]) {
    for (const lx of [40, 46, 52, 58]) vias.push(at([BOARD.x + lx, BOARD.y + ly, BOARD_TOP + 0.25]));
  }
  out.push(k.dotsSvg(vias, { size: 0.4, tone: "lo" }));
  for (const [hx, hy] of [[4, 4], [60, 4], [4, 84], [60, 84]]) {
    out.push(L(k.ring(BOARD.x + hx, BOARD.y + hy, 1.8, BOARD_TOP, P, 16), { tone: "lo" }));
    out.push(k.dotsSvg([at([BOARD.x + hx, BOARD.y + hy, BOARD_TOP])], { size: 0.42 }));
  }
  for (let index = 0; index < 4; index++) {
    out.push(S(k.slabOf({ x: BOARD.x + 6 + index * 11, y: BOARD.y + 60, w: 6, d: 3.2, r: 0.6 }, BOARD_TOP, 1.5, P, 3), { tone: "mid", crease: "none" }));
  }
  out.push(S(k.cylinder(BOARD.x + 10, BOARD.y + 74, 1.7, BOARD_TOP, 2.6, P, 16), { tone: "mid" }));
  out.push(S(k.cylinder(BOARD.x + 18, BOARD.y + 74, 1.7, BOARD_TOP, 2.6, P, 16), { tone: "mid" }));
  return out.join("");
}

function fpc() {
  const out = [];
  const ribbons = [8, 14, 20];
  ribbons.forEach((y0, index) => {
    const y1 = -6 + index * 4;
    out.push(`<path class="tp-fpc" d="${k.pathOf([
      at([-85, y0, INK - 0.5]),
      at([-89, y0 - 3, INK - 2.2]),
      at([-94, (y0 + y1) / 2 - 1, 22.4]),
      at([-99, y1 + 1, 19.6]),
      at([-102.4, y1, BOARD_TOP + 1]),
    ])}"/>`);
  });
  ribbons.forEach((y0) => {
    out.push(S(k.slabOf({ x: -86.8, y: y0 - 2.2, w: 5.2, d: 4.4, r: 0.8 }, INK - 0.3, 1, P, 3), { tone: "mid", crease: "none" }));
  });
  return out.join("");
}
function panel() {
  const out = [`<path class="iso-halo" d="${k.haloOf(FRAME, PLATE_H, FRAME_H + 6, P)}"/>`];
  out.push(S(k.slabOf(FRAME, PLATE_H, FRAME_H, P, 8, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(FRAME, 3), FRAME_TOP, P), { tone: "faint" }));
  for (const [x, y] of k.corners(FRAME, 6)) {
    out.push(k.dotsSvg([at([x, y, FRAME_TOP])], { size: 0.44 }));
  }
  out.push(S(k.slabOf(GLASS, FRAME_TOP, GLASS_TOP - FRAME_TOP, P, 6, 0.6), { tone: "lo" }));
  out.push(S(k.slabOf(FILM, GLASS_TOP, FILM_TOP - GLASS_TOP, P, 6), { tone: "mid", lit: true, crease: "none" }));
  const grid = [];
  grid.push(`<path class="tp-bus" d="${outOf({ x: FILM.x, y: FILM.y, w: BUS_W, d: FILM.d, r: 1 })}"/>`);
  grid.push(`<path class="tp-bus" d="${outOf({ x: FILM.x + BUS_W, y: FILM.y, w: FILM.w - BUS_W, d: BUS_W, r: 1 })}"/>`);
  for (let index = 0; index < COLS; index++) {
    grid.push(`<path class="tp-col" d="${outOf({ x: COL_AT(index) - 2.5, y: FILM.y + 2.4, w: 5, d: FILM.d - 3.4, r: 1.2 })}"/>`);
  }
  for (let row = 0; row < ROWS; row++) {
    const y = ROW_AT(row);
    const parts = [];
    parts.push(`<path class="tp-line" d="${k.pathOf([at([COL_X0, y, INK]), at([COL_AT(COLS - 1), y, INK])])}"/>`);
    for (let col = 0; col < COLS; col++) {
      const cx = COL_AT(col);
      parts.push(`<path class="tp-node" data-col="${col}" d="${k.pathOf([[cx, y - NODE_R], [cx + NODE_R, y], [cx, y + NODE_R], [cx - NODE_R, y]].map(([px, py]) => at([px, py, INK + 0.12])), true)}"/>`);
    }
    grid.push(`<g class="tp-row" data-row="${row}">${parts.join("")}</g>`);
  }
  out.push(`<g class="tp-grid">${grid.join("")}</g>`);
  return out.join("");
}

function gantry() {
  const out = [];
  for (const [x, y] of [[-RAIL_X, -RAIL_HALF], [-RAIL_X, RAIL_HALF], [RAIL_X, -RAIL_HALF], [RAIL_X, RAIL_HALF]]) {
    out.push(S(k.cylinder(x, y, 3.1, PLATE_H, RAIL_Z - PLATE_H - 1.4, P, 20), { tone: "lo" }));
    out.push(S(G.sphereOf([x, y, RAIL_Z - 1.4], 3, P), { tone: "lo" }));
  }
  for (const side of [-1, 1]) {
    const rod = G.rodOut(G.frameAlong([side * RAIL_X, 0, RAIL_Z], [0, 1, 0]), -RAIL_HALF, RAIL_HALF, 2.2, P);
    out.push(S(rod.paths, { tone: "mid" }));
  }
  const beam = G.prismOf(G.frameAlong([-BEAM_X, 0, BRIDGE_Z], [1, 0, 0]), [[-2.9, 0], [2.9, 0], [2.9, 4.1], [1.9, 5], [-1.9, 5], [-2.9, 4.1]], 0, BEAM_X * 2, P);
  const bridge = [S(beam, { tone: "hi" })];
  bridge.push(L(k.lineOnTop([-BEAM_X + 5, -1.3], [BEAM_X - 5, -1.3], BRIDGE_TOP + 0.02, P), { tone: "faint" }));
  bridge.push(L(k.lineOnTop([-BEAM_X + 5, 1.3], [BEAM_X - 5, 1.3], BRIDGE_TOP + 0.02, P), { tone: "faint" }));
  for (const side of [-1, 1]) {
    bridge.push(S(k.slabOf({ x: side * BEAM_X - 1.8, y: -3.3, w: 3.6, d: 6.6, r: 1 }, BRIDGE_Z, 5, P, 3), { tone: "lo" }));
  }
  const carriage = G.prismOf(G.frameAlong([0, 0, BRIDGE_TOP], [1, 0, 0]), [[-7.2, 0], [7.2, 0], [7.2, 4.6], [6.1, 6], [-6.1, 6], [-7.2, 4.6]], -9.5, 9.5, P);
  const carParts = [S(carriage, { tone: "mid" })];
  carParts.push(S(k.slabOf({ x: -3, y: FY - 2.4, w: 6, d: 4.8, r: 0.8 }, BRIDGE_TOP - 0.8, 0.8, P, 3), { tone: "lo", crease: "none" }));
  const finger = G.solidOf(FINGER_PROFILE, G.frameAlong([0, FY, BRIDGE_TOP], [0, 0, -1]), P);
  carParts.push(S(finger, { tone: "hi", lit: true, crease: "none" }));
  out.push(`<g class="tp-bridge" data-part="bridge">${bridge.join("")}<g class="tp-carriage" data-part="carriage">${carParts.join("")}</g></g>`);
  const strap = strapD(COL_AT(4), ROW_AT(3), DZ_HOVER);
  out.push(`<path class="tp-strap" data-part="strap" d="${strap}"/>`);
  return out.join("");
}

function strapD(fx, fy, dz) {
  const p0 = at([fx, fy - FY, CARRIAGE_TOP + dz]);
  const p3 = at([POST[0], POST[1], 44.6]);
  const mix = (t) => [p0[0] + (p3[0] - p0[0]) * t, p0[1] + (p3[1] - p0[1]) * t];
  const c1 = mix(0.35);
  const c2 = mix(0.7);
  return k.pathOf([p0, [c1[0], c1[1] + 6], [c2[0], c2[1] + 7.5], p3]);
}
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A capacitive touch panel on a test bench: a glass sample with a transparent ITO sensor grid of ten columns and seven rows, an XY gantry carrying a grounded robot fingertip, a controller board joined by ribbon cables, and a picofarad meter.",
  body: [plate(), board(), panel(), fpc(), sample(), meter(), post(), gantry()],
});

const STAGES = [
  {
    name: "A finger is a wire",
    plain: "Your body holds a tiny bit of electric charge. When a fingertip comes near the screen, that charge reaches out — and the screen can feel it. No press, no push.",
    precise: "A fingertip is a conductor at body potential. Touching the panel couples a fraction of a picofarad into the node beneath the glass — pressure and skin colour play no part.",
  },
  {
    name: "An invisible lace",
    plain: "Under the glass hides a see-through net of a clear metal, thinner than a hair. Where a row crosses a column, they weave a tiny invisible button.",
    precise: "A transparent indium-tin-oxide film carries drive columns; a second layer carries sense rows. Every crossing is a mutual capacitor — up to hundreds of sensors under one finger.",
  },
  {
    name: "The scan",
    plain: "The chip asks the net one question at a time: anyone on this row? It races through every row in a few thousandths of a second — far too fast for your eyes.",
    precise: "The controller strobes each column and reads every row: a full 10×7 frame in 8.2 ms, 122 frames a second, so even the quickest tap cannot slip between frames.",
  },
  {
    name: "The reading",
    plain: "Right where you touched, one little button whispers here! — quieter than a picofarad. The chip follows the whisper and turns it into a dot on the glass.",
    precise: "From the ΔC map the controller takes the strongest node, interpolates with its neighbours and reports x,y — finer than a millimetre — then filters hand jitter before the pointer moves.",
  },
];

const COL_JSON = Array.from({ length: COLS }, (_, index) => COL_AT(index));
const ROW_JSON = Array.from({ length: ROWS }, (_, index) => ROW_AT(index));

const css = `<style>
.tp-wrap{counter-reset:tp}
.tp-grid{transition:opacity .5s var(--anatomy-ease)}
.tp-wrap[data-stage="0"] .tp-grid{opacity:.42}
.tp-bus{fill:var(--anatomy-shade-2);stroke:var(--anatomy-lo);stroke-width:.5}
.tp-col{fill:none;stroke:var(--anatomy-lo);stroke-width:.7;transition:stroke .4s var(--anatomy-ease)}
.tp-wrap[data-stage="1"] .tp-col{stroke:var(--anatomy-mid)}
.tp-line{fill:none;stroke:var(--anatomy-lo);stroke-width:.6;transition:stroke .22s linear}
.tp-node{fill:var(--anatomy-shade-2);stroke:var(--anatomy-lo);stroke-width:.5;transition:fill .2s linear,stroke .2s linear}
.tp-row[data-scan] .tp-line{stroke:var(--anatomy-hi)}
.tp-row[data-scan] .tp-node{stroke:var(--anatomy-hi)}
.tp-node[data-hit]{fill:var(--anatomy-lit);stroke:var(--anatomy-lit)}
.tp-fpc{fill:none;stroke:var(--anatomy-mid);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.tp-needle{fill:none;stroke:var(--anatomy-hi);stroke-width:.9;stroke-linecap:round}
.tp-cap{fill:var(--anatomy-top);stroke:var(--anatomy-lo);stroke-width:.5}
.tp-wrap[data-stage="3"] .tp-bezel .iso-edge{stroke:var(--anatomy-lit)}
.tp-strap{fill:none;stroke:var(--anatomy-mid);stroke-width:.75}
.tp-led{fill:var(--anatomy-green);transition:opacity .16s linear}
.tp-glow{fill:var(--anatomy-green);opacity:.1;filter:blur(2.4px);transition:opacity .16s linear}
.tp-stages{margin:16px 0 40px;display:grid;gap:14px}
.tp-tabs{display:flex;flex-wrap:wrap;gap:8px}
.tp-tab{display:inline-flex;align-items:center;gap:9px;padding:8px 12px;border:1px solid var(--anatomy-lo);background:transparent;color:var(--anatomy-text);font:11px/1 var(--anatomy-mono);letter-spacing:.05em;text-transform:uppercase;cursor:pointer;border-radius:2px;transition:border-color .2s var(--anatomy-ease),color .2s var(--anatomy-ease)}
.tp-tab:hover{border-color:var(--anatomy-mid);color:var(--anatomy-strong)}
.tp-tab[aria-pressed="true"]{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.tp-num{display:grid;place-items:center;width:17px;height:17px;border:1px solid currentColor;border-radius:50%;font-size:10px;opacity:.75}
.tp-copy{display:grid;gap:7px;padding-left:13px;border-left:1px solid var(--anatomy-lo)}
.tp-plain{margin:0;font-size:14px;color:var(--anatomy-text);max-width:62ch}
.tp-precise{margin:0;font-size:11.5px;color:var(--anatomy-muted);font-family:var(--anatomy-mono);max-width:76ch}
.tp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.iso-stage{touch-action:pan-y}
.iso-stage:focus{outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
@media (max-width:560px){.tp-plain{font-size:13px}}
</style>`;

const stagesHtml = `
<section class="tp-stages" aria-label="How a touch becomes a coordinate">
  <div class="tp-tabs">
    ${STAGES.map((stage, index) => `<button class="tp-tab" type="button" data-step="${index}" aria-pressed="${index === 0}"><span class="tp-num">${index + 1}</span>${stage.name}</button>`).join("")}
  </div>
  <div class="tp-copy">
    <p class="tp-plain" data-plain>${STAGES[0].plain}</p>
    <p class="tp-precise" data-precise>${STAGES[0].precise}</p>
  </div>
</section>`;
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
