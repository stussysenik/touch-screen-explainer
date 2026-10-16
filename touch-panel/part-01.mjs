import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { kitScript } from "../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 660;
const HEIGHT = 470;

const PLATE = { x: -170, y: -120, w: 340, d: 240, r: 10 };
const PLATE_H = 14;
const FOOT_H = 5;

const FRAME = { x: -92, y: -52, w: 184, d: 104, r: 6 };
const FRAME_H = 8;
const FRAME_TOP = PLATE_H + FRAME_H;
const GLASS = { x: -85, y: -45, w: 170, d: 90, r: 4 };
const GLASS_TOP = 26.5;
const FILM = k.insetPlan(GLASS, 0.6);
const INK = 27.2;

const BUS_W = 3.2;
const COLS = 10;
const ROWS = 7;
const COL_X0 = -81.2;
const COL_X1 = 84.4;
const COL_PITCH = (COL_X1 - COL_X0) / COLS;
const COL_AT = (index) => COL_X0 + COL_PITCH * (index + 0.5);
const ROW_AT = (index) => -36 + index * 12;
const NODE_R = 2.6;
