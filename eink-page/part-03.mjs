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
