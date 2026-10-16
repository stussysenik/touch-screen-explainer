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
