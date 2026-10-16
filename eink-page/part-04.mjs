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
