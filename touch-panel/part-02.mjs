const RAIL_X = 104;
const RAIL_Z = 34.4;
const RAIL_HALF = 58;
const BEAM_X = 116;
const BRIDGE_Z = 36;
const BRIDGE_TOP = 41;
const CARRIAGE_TOP = 47;
const CARRIAGE_Y = 6.5;
const FY = 5.6;
const FINGER_PROFILE = [[0, 1.9], [0.5, 1.9], [6.2, 1.9], [7.4, 2.6], [8.6, 3.4], [9.4, 4.1], [10.2, 4.5, 1], [11, 4.3, 1], [11.7, 3.4, 1], [12.1, 2.3, 1], [12.3, 1.2, 1]];
const FILM_TOP = GLASS_TOP + 0.5;
const TIP_Z = BRIDGE_TOP - FINGER_PROFILE[FINGER_PROFILE.length - 1][0];
const DZ_TOUCH = FILM_TOP + 0.6 - TIP_Z;
const DZ_HOVER = 11;
const SWEEP_X = 76;
const SWEEP_Y = 39;

const BOARD = { x: -166, y: -44, w: 64, d: 88, r: 3 };
const BOARD_TOP = 17;

const METER = { x: 142, y: 52, z: 31, r: 15.5 };
const NEEDLE_LEN = 12.4;
const REST_C = 0.42;
const FULL_C = 1;

const POST = [152, -92];
const SAMPLE = { x: 34, y: 54, w: 52, d: 34, r: 3 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    ...k.boxCorners({ x: -BEAM_X, y: -RAIL_HALF, w: BEAM_X * 2, d: RAIL_HALF * 2 }, 0, 47),
    ...k.boxCorners({ x: METER.x - METER.r, y: METER.y - 11, w: METER.r * 2, d: 22 }, 0, 47),
    ...k.boxCorners({ x: POST[0] - 6, y: POST[1] - 6, w: 12, d: 12 }, 0, 46),
  ],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 45, elevation: 32 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const outOf = (plan, z = INK) => k.planOutline(plan, z, P, 8);
const DEG = Math.PI / 180;
