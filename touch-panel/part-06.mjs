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
