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
