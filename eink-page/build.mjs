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

const BEZEL = { x: -160, y: -108, w: 274, d: 130, r: 7 };
const BEZEL_TOP = 20;
const GLASS = { x: -152, y: -100, w: 258, d: 114, r: 4 };
const BACK_TOP = 21.4;
const INK_TOP = 23;
const GLASS_TOP = 24.6;
const NOTCH = { x: 66, y: -12, w: 40, d: 26 };
const GLASS_SHAPE = [[-152, -100], [106, -100], [106, NOTCH.y], [NOTCH.x, NOTCH.y], [NOTCH.x, 14], [-152, 14]];
const INK_SHAPE = [[-144, -92], [98, -92], [98, -8], [70, -8], [70, 4], [-144, 4]];

const D_TOP = -82;
const DIGIT_X = [-136, -84, -18, 34];
const COLON = [[-38, -66], [-38, -42]];
const SEG_LOCAL = {
  a: [2.2, 1, 29.6, 9],
  g: [2.2, 25.5, 29.6, 9],
  d: [2.2, 50, 29.6, 9],
  f: [1, 12, 9, 22],
  b: [24, 12, 9, 22],
  e: [1, 37, 9, 22],
  c: [24, 37, 9, 22],
};
const SEG_ORDER = ["a", "b", "c", "d", "e", "f", "g"];
const SEG_MAP = { 0: "abcdef", 1: "bc", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg" };

const BOARD = { x: 40, y: 30, w: 64, d: 70, r: 3 };
const BOARD_TOP = 17.6;
const BOX = { x: -150, y: 50, w: 66, d: 42, r: 3 };
const BOX_TOP = 34;
const ROCKER = { x: -140, y: 58, w: 20, d: 12, r: 1.4 };
const BUTTON = [-118, 76];
const LED = [-108, 64];
const TRAY = { x: -20, y: 56, w: 44, d: 26, r: 2.4 };
const CELL_AT = [[74, -4.5], [84.5, -4.5], [74, 1.2], [84.5, 1.2]];
const SPARE_AT = [[-8, 64], [4, 70]];
const STRIP = { x: 98, y: -92, w: 8, d: 52, r: 1 };
const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    ...k.boxCorners(BEZEL, PLATE_H, BEZEL_TOP),
    ...k.boxCorners({ x: -152, y: -100, w: 258, d: 114 }, 0, 26),
    ...k.boxCorners(BOX, PLATE_H, BOX_TOP),
    ...k.boxCorners(BOARD, PLATE_H, BOARD_TOP),
  ],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 42, elevation: 40 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const outOf = (plan, z = GLASS_TOP) => k.planOutline(plan, z, P, 8);
const rrect = (plan, steps = 4) => k.pathOf(k.roundedPlan(plan, steps), true);
const segPlan = (digit, seg) => {
  const [dx, dy, w, d] = SEG_LOCAL[seg];
  return { x: DIGIT_X[digit] + dx, y: D_TOP + dy, w, d, r: 2 };
};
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
  const label = { x: -160, y: 100, w: 46, d: 9, r: 1.2 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  out.push(L([30, 23].map((w, i) => k.lineOnTop([label.x + 5, label.y + 2.8 + i * 3.2], [label.x + 5 + w, label.y + 2.8 + i * 3.2], 0.8, P)).join(""), { tone: "lo", free: true }));
  out.push(k.dotsSvg([at([label.x + label.w - 4, label.y + label.d / 2, 0.8])], { size: 0.45 }));
  return out.join("");
}

function controlBox() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOX, PLATE_H, 20, P)}"/>`];
  out.push(S(k.slabOf(BOX, PLATE_H, 20, P, 5, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BOX, 3), BOX_TOP, P), { tone: "faint" }));
  out.push(S(k.slabOf(ROCKER, BOX_TOP, 2.6, P, 2), { tone: "hi", crease: "none" }));
  out.push(L(k.lineOnTop([ROCKER.x + 2, ROCKER.y + ROCKER.d / 2], [ROCKER.x + ROCKER.w - 2, ROCKER.y + ROCKER.d / 2], BOX_TOP + 2.62, P), { tone: "lo", free: true }));
  const left = at([ROCKER.x + 4, ROCKER.y + ROCKER.d / 2, BOX_TOP + 2.75]);
  const right = at([ROCKER.x + ROCKER.w - 4, ROCKER.y + ROCKER.d / 2, BOX_TOP + 2.75]);
  out.push(`<circle class="ep-powdot" data-side="off" cx="${left[0].toFixed(2)}" cy="${left[1].toFixed(2)}" r="1"/>`);
  out.push(`<circle class="ep-powdot" data-side="on" cx="${right[0].toFixed(2)}" cy="${right[1].toFixed(2)}" r="1"/>`);
  const btn = at([BUTTON[0], BUTTON[1], BOX_TOP + 2.4]);
  out.push(S(k.cylinder(BUTTON[0], BUTTON[1], 5.4, BOX_TOP, 2.4, P, 24), { tone: "lo" }));
  out.push(L(k.ring(BUTTON[0], BUTTON[1], 4.1, BOX_TOP + 2.4, P, 24), { tone: "lo" }));
  out.push(`<circle class="ep-btn" data-part="button" cx="${btn[0].toFixed(2)}" cy="${btn[1].toFixed(2)}" r="2"/>`);
  const led = at([LED[0], LED[1], BOX_TOP + 0.3]);
  out.push(`<circle class="ep-glow" data-part="ledglow" cx="${led[0].toFixed(2)}" cy="${led[1].toFixed(2)}" r="3.4"/>`);
  out.push(`<circle class="ep-led" data-part="led" cx="${led[0].toFixed(2)}" cy="${led[1].toFixed(2)}" r="1.3"/>`);
  const screwA = at([BOX.x + 6, BOX.y + 6, BOX_TOP]);
  const screwB = at([BOX.x + BOX.w - 6, BOX.y + 6, BOX_TOP]);
  out.push(k.dotsSvg([screwA, screwB], { size: 0.44 }));
  out.push(`<g transform="${k.topMatrix([ROCKER.x + 10, ROCKER.y + ROCKER.d + 5.5], BOX_TOP + 0.06, P)}"><text class="iso-face-text" x="0" y="0" font-size="3" text-anchor="middle" dominant-baseline="central">PWR</text></g>`);
  return out.join("");
}

function driverBoard() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, PLATE_H, 6, P)}"/>`];
  out.push(S(k.slabOf(BOARD, PLATE_H, 3.6, P, 5, 0.7), { tone: "mid" }));
  const BT = k.topMatrix([BOARD.x, BOARD.y], BOARD_TOP + 0.08, P);
  const art = [];
  art.push(L(rrect({ x: 3, y: 3, w: 58, d: 64, r: 1.4 }, 5), { tone: "faint" }));
  out.push(`<g transform="${BT}">${art.join("")}</g>`);
  out.push(S(k.slabOf({ x: BOARD.x + 34, y: BOARD.y + 16, w: 22, d: 30, r: 1.2 }, BOARD_TOP, 4, P, 4), { tone: "lo" }));
  const pins = [];
  for (let index = 0; index < 6; index++) {
    pins.push(L(k.pathOf([[34, 19 + index * 4.6], [30.4, 19 + index * 4.6]]), { tone: "faint" }));
    pins.push(L(k.pathOf([[56, 19 + index * 4.6], [59.6, 19 + index * 4.6]]), { tone: "faint" }));
  }
  out.push(`<g transform="${BT}">${pins.join("")}</g>`);
  out.push(S(k.slabOf({ x: BOARD.x + 22, y: BOARD.y + 1, w: 16, d: 9, r: 1.2 }, BOARD_TOP, 2.4, P, 3), { tone: "lo" }));
  const fcontacts = [];
  for (let index = 0; index < 6; index++) {
    fcontacts.push(L(k.pathOf([[22, 3.6 + index * 1.1], [38, 3.6 + index * 1.1]]), { tone: "faint" }));
  }
  out.push(`<g transform="${k.topMatrix([BOARD.x, BOARD.y], BOARD_TOP + 2.48, P)}">${fcontacts.join("")}</g>`);
  out.push(S(k.slabOf({ x: BOARD.x + 6, y: BOARD.y + 10, w: 6, d: 4, r: 0.6 }, BOARD_TOP, 1.6, P, 3), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: BOARD.x + 6, y: BOARD.y + 56, w: 6, d: 4, r: 0.6 }, BOARD_TOP, 1.6, P, 3), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(BOARD.x + 12, BOARD.y + 36, 1.7, BOARD_TOP, 2.6, P, 16), { tone: "mid" }));
  for (const [hx, hy] of [[4, 4], [60, 4], [4, 66], [60, 66]]) {
    out.push(L(k.ring(BOARD.x + hx, BOARD.y + hy, 1.8, BOARD_TOP, P, 16), { tone: "lo" }));
    out.push(k.dotsSvg([at([BOARD.x + hx, BOARD.y + hy, BOARD_TOP])], { size: 0.42 }));
  }
  const vias = [];
  for (const ly of [56, 61]) {
    for (const lx of [18, 24, 30]) vias.push(at([BOARD.x + lx, BOARD.y + ly, BOARD_TOP + 0.25]));
  }
  out.push(k.dotsSvg(vias, { size: 0.4, tone: "lo" }));
  out.push(`<g transform="${k.topMatrix([BOARD.x + 34, BOARD.y + 58], BOARD_TOP + 0.08, P)}"><text class="iso-face-text" x="0" y="0" font-size="3" text-anchor="middle" dominant-baseline="central">EKC-1</text></g>`);
  return out.join("");
}
function panel() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BEZEL, PLATE_H, 11, P)}"/>`];
  out.push(S(k.slabOf(BEZEL, PLATE_H, 6, P, 7, 0.9), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BEZEL, 4), BEZEL_TOP, P), { tone: "faint" }));
  out.push(S(k.slabOf(GLASS, BEZEL_TOP, BACK_TOP - BEZEL_TOP, P, 5, 0.5), { tone: "lo" }));
  out.push(S(G.prismOf(G.frameAlong([0, 0, 0], [0, 0, 1]), INK_SHAPE, BACK_TOP, INK_TOP, P), { tone: "hi", lit: true, crease: "none" }));
  out.push(`<path class="ep-fluid" d="${k.pathOf([at([70, -8, INK_TOP + 0.05]), at([98, -8, INK_TOP + 0.05])])}"/>`);
  out.push(`<path class="ep-fluid" d="${k.pathOf([at([70, -8, INK_TOP + 0.05]), at([70, 4, INK_TOP + 0.05])])}"/>`);
  out.push(S(G.prismOf(G.frameAlong([0, 0, 0], [0, 0, 1]), GLASS_SHAPE, INK_TOP, GLASS_TOP, P), { tone: "hi" }));
  const segs = [];
  DIGIT_X.forEach((_, digit) => {
    SEG_ORDER.forEach((seg) => {
      segs.push(`<path class="ep-seg" data-d="${digit}" data-s="${seg}" d="${k.pathOf(k.roundedPlan(segPlan(digit, seg), 2), true)}"/>`);
    });
  });
  COLON.forEach(([cx, cy]) => {
    segs.push(`<path class="ep-seg" data-d="c" data-s="0" data-on d="${k.pathOf(k.roundedPlan({ x: cx, y: cy, w: 8, d: 8, r: 2 }, 3), true)}"/>`);
  });
  out.push(`<g transform="${k.topMatrix([0, 0], INK_TOP + 0.06, P)}">${segs.join("")}</g>`);
  out.push(`<g transform="${k.topMatrix([0, 0], INK_TOP + 0.04, P)}"><path class="ep-margin" d="${k.pathOf(k.roundedPlan({ x: -140, y: -86, w: 212, d: 68, r: 2 }, 2), true)}"/></g>`);
  return out.join("");
}
function cutaway() {
  const out = [];
  const pads = [];
  for (const [px, py] of [...CELL_AT, [91.5, -4.5], [91.5, 1.2]]) {
    pads.push(S(k.slabOf({ x: px - 2.3, y: py - 2.3, w: 4.6, d: 4.6, r: 0.8 }, BACK_TOP, 0.5, P, 3), { tone: "mid", crease: "none" }));
  }
  out.push(pads.join(""));
  const PROFILE = [[0, 1.2], [0.4, 2.2], [1.4, 2.6], [4.2, 2.6], [5.2, 2.2], [5.6, 1.2]];
  CELL_AT.forEach(([cx, cy]) => {
    out.push(S(G.solidOf(PROFILE, G.frameAlong([cx, cy, BACK_TOP + 0.5], [0, 0, 1]), P), { tone: "hi", lit: true, crease: "none" }));
  });
  const spots = [[-1.5, -0.6, 1.5], [1.4, -0.7, 1.5], [-0.1, 1.6, 1.6], [1.3, 0.8, 3.6], [-1.3, 0.6, 3.7], [0.1, -1.5, 3.6]];
  CELL_AT.forEach(([cx, cy], index) => {
    const balls = [];
    spots.forEach(([dx, dy, dz], bi) => {
      const q = at([cx + dx, cy + dy, BACK_TOP + 0.5 + dz]);
      balls.push(`<circle class="ep-ball" data-cell="${index}" data-b="${(bi + index) % 2}" cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" r="1.08"/>`);
    });
    out.push(balls.join(""));
  });
  out.push(`<g transform="${k.topMatrix([88, -17], GLASS_TOP + 0.06, P)}"><text class="ep-etch" x="0" y="0" font-size="4.4" text-anchor="middle" dominant-baseline="central">+</text></g>`);
  out.push(`<g transform="${k.topMatrix([91.5, 1.2], BACK_TOP + 0.62, P)}"><text class="ep-etch" x="0" y="0" font-size="4" text-anchor="middle" dominant-baseline="central">−</text></g>`);
  return out.join("");
}
function props() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(TRAY, PLATE_H, 5, P)}"/>`);
  out.push(S(k.slabOf(TRAY, PLATE_H, 1.4, P, 4, 1), { tone: "lo" }));
  out.push(S(k.slabOf(k.insetPlan(TRAY, 3), PLATE_H + 1.4, 0.5, P, 4), { tone: "mid", crease: "none" }));
  const SPROF = [[0, 1], [0.4, 1.8], [1.2, 2.1], [3.4, 2.1], [4.2, 1.8], [4.6, 1]];
  SPARE_AT.forEach(([cx, cy]) => {
    out.push(S(G.solidOf(SPROF, G.frameAlong([cx, cy, PLATE_H + 1.9], [0, 0, 1]), P), { tone: "hi", lit: true, crease: "none" }));
  });
  const sspots = [[-1.2, -0.5, 1.2], [1.1, -0.6, 1.3], [-1.1, 0.8, 2.9], [1.2, 0.5, 3]];
  SPARE_AT.forEach(([cx, cy], index) => {
    const balls = [];
    sspots.forEach(([dx, dy, dz], bi) => {
      const q = at([cx + dx, cy + dy, PLATE_H + 1.9 + dz]);
      balls.push(`<circle class="ep-ball" data-b="${(bi + index) % 2}" cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" r="0.85"/>`);
    });
    out.push(balls.join(""));
  });
  out.push(`<path class="ep-wire" d="${k.pathOf([
    at([-83, 66, 30]),
    at([-70, 77, 22]),
    at([-40, 81, 16.2]),
    at([0, 79, 15.2]),
    at([26, 74, 15.6]),
    at([37, 67, 16.8]),
  ])}"/>`);
  out.push(S(k.slabOf({ x: -88, y: 62, w: 5, d: 8, r: 1 }, 26, 4, P, 3), { tone: "lo", crease: "none" }));
  out.push(S(k.slabOf(STRIP, GLASS_TOP, 1, P, 3, 1), { tone: "mid" }));
  const ticks = [];
  for (let index = 0; index < 10; index++) {
    ticks.push(`<path class="ep-tick" d="${k.pathOf([at([STRIP.x + STRIP.w - 1.4, STRIP.y + 4 + index * 4.8, GLASS_TOP + 1.02]), at([STRIP.x + 1.4, STRIP.y + 4 + index * 4.8, GLASS_TOP + 1.02])])}"/>`);
  }
  out.push(ticks.join(""));
  out.push(`<path class="ep-fpc" d="${k.pathOf([
    at([102, -44, GLASS_TOP + 0.6]),
    at([110, -26, 23]),
    at([109, -4, 20.6]),
    at([100, 14, 19]),
    at([86, 26, 18]),
    at([74, 33, 18.4]),
  ])}"/>`);
  return out.join("");
}
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "An e-ink panel on a test bench: a display over a bezel whose front-right corner is cut away to reveal the ink layer — microcapsules of black and white pigment standing on pixel electrode pads; below sit a controller board joined by a ribbon cable, a power box with a rocker switch and refresh button, and a tray of spare capsules.",
  body: [plate(), panel(), cutaway(), controlBox(), driverBoard(), props()],
});

const STAGES = [
  {
    name: "Tiny ink tanks",
    plain: "Inside the screen sit millions of tiny tanks. Each one holds black beads and white beads floating in clear oil. A little electric push decides which colour floats to the front: white beads up, and the tank looks white; black beads up, and it looks dark.",
    precise: "Each pixel is a microcapsule of electrophoretic fluid. A field across the cell — from the transparent front electrode to a pixel electrode on the backplane — drags the charged pigment: the beads pressed against the glass give the pixel its colour.",
  },
  {
    name: "A million tanks",
    plain: "The screen is a wall of these tanks, packed thousands across. To draw the clock, the chip fills in tanks one after another — the picture is painted tank by tank, fast enough that your eye sees it appear whole.",
    precise: "An active matrix addresses the capsules row by row through gate and source drivers. The controller writes a voltage waveform that flips each capsule; here the clock patches turn on in sequence, the way the image is written on a real panel.",
  },
  {
    name: "It remembers",
    plain: "Cut the power and the picture stays. The beads have nowhere to swim, so the clock keeps resting on the glass — no battery needed to hold it. Only changing the picture costs energy.",
    precise: "Electrophoretic cells are bistable: pigment keeps its position against the electrode without any holding voltage. The panel draws power only while a new image is written — this is why e-readers last weeks on one charge.",
  },
  {
    name: "The slow paint swap",
    plain: "Changing the page is slow, and the screen blinks dark, then bright, then settles on the new picture. That blink is the panel shaking loose the old beads so no ghost of the last page stays behind.",
    precise: "A full refresh writes a clearing waveform — inverting the whole panel twice — before the new frame, removing DC imbalance and ghosting. A partial update repaints only the changed patches: faster, but residue slowly builds.",
  },
];

const css = `<style>
.ep-wrap{counter-reset:ep}
.ep-seg{fill:#e9e9ee;stroke:var(--anatomy-lo);stroke-width:.5;transition:fill .22s linear,opacity .5s var(--anatomy-ease)}
.ep-seg[data-on]{fill:#1b1b20;stroke:var(--anatomy-mid)}
.ep-wrap[data-flash="1"] .ep-seg{fill:#1b1b20}
.ep-wrap[data-flash="2"] .ep-seg{fill:#e9e9ee}
.ep-wrap[data-stage="0"] .ep-seg{opacity:.4}
.ep-margin{fill:none;stroke:var(--anatomy-lo);stroke-width:.5}
.ep-fluid{fill:none;stroke:#17171b;stroke-width:2.4;stroke-linecap:round}
.ep-ball{stroke:var(--anatomy-lo);stroke-width:.4;transition:fill .25s linear}
.ep-ball[data-b="0"]{fill:#f6f6f8}
.ep-ball[data-b="1"]{fill:#17171b}
.ep-btn{fill:var(--anatomy-hi);transition:fill .15s linear}
.ep-powdot{fill:var(--anatomy-lo);transition:fill .2s linear}
.ep-wrap[data-power="on"] .ep-powdot[data-side="on"]{fill:var(--anatomy-lit)}
.ep-wrap[data-power="off"] .ep-powdot[data-side="off"]{fill:var(--anatomy-lit)}
.ep-led{fill:var(--anatomy-green);transition:opacity .2s linear}
.ep-glow{fill:var(--anatomy-green);opacity:.08;filter:blur(2.4px);transition:opacity .2s linear}
.ep-etch{fill:var(--anatomy-muted);font-family:var(--anatomy-mono)}
.ep-tick{fill:none;stroke:var(--anatomy-lo);stroke-width:.6}
.ep-wire{fill:none;stroke:var(--anatomy-mid);stroke-width:1.6;stroke-linecap:round}
.ep-fpc{fill:none;stroke:var(--anatomy-mid);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.ep-stages{margin:16px 0 40px;display:grid;gap:14px}
.ep-tabs{display:flex;flex-wrap:wrap;gap:8px}
.ep-tab{display:inline-flex;align-items:center;gap:9px;padding:8px 12px;border:1px solid var(--anatomy-lo);background:transparent;color:var(--anatomy-text);font:11px/1 var(--anatomy-mono);letter-spacing:.05em;text-transform:uppercase;cursor:pointer;border-radius:2px;transition:border-color .2s var(--anatomy-ease),color .2s var(--anatomy-ease)}
.ep-tab:hover{border-color:var(--anatomy-mid);color:var(--anatomy-strong)}
.ep-tab[aria-pressed="true"]{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.ep-num{display:grid;place-items:center;width:17px;height:17px;border:1px solid currentColor;border-radius:50%;font-size:10px;opacity:.75}
.ep-copy{display:grid;gap:7px;padding-left:13px;border-left:1px solid var(--anatomy-lo)}
.ep-plain{margin:0;font-size:14px;color:var(--anatomy-text);max-width:62ch}
.ep-precise{margin:0;font-size:11.5px;color:var(--anatomy-muted);font-family:var(--anatomy-mono);max-width:76ch}
.ep-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.iso-stage{touch-action:pan-y}
.iso-stage:focus{outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
@media (max-width:560px){.ep-plain{font-size:13px}}
</style>`;

const stagesHtml = `
<section class="ep-stages" aria-label="How an e-ink panel keeps its picture">
  <div class="ep-tabs">
    ${STAGES.map((stage, index) => `<button class="ep-tab" type="button" data-step="${index}" aria-pressed="${index === 0}"><span class="ep-num">${index + 1}</span>${stage.name}</button>`).join("")}
  </div>
  <div class="ep-copy">
    <p class="ep-plain" data-plain>${STAGES[0].plain}</p>
    <p class="ep-precise" data-precise>${STAGES[0].precise}</p>
  </div>
</section>`;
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
