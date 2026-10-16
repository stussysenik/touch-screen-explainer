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
