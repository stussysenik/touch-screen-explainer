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
