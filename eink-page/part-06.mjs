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
