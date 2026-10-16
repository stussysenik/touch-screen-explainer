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
