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

const BEZEL = { x: -160, y: -108, w: 274, d: 130, r: 7 };
const BEZEL_TOP = 20;
const GLASS = { x: -152, y: -100, w: 258, d: 114, r: 4 };
const BACK_TOP = 21.4;
const INK_TOP = 23;
const GLASS_TOP = 24.6;
const NOTCH = { x: 66, y: -12, w: 40, d: 26 };
const GLASS_SHAPE = [[-152, -100], [106, -100], [106, NOTCH.y], [NOTCH.x, NOTCH.y], [NOTCH.x, 14], [-152, 14]];
const INK_SHAPE = [[-144, -92], [98, -92], [98, -8], [70, -8], [70, 4], [-144, 4]];

const D_TOP = -82;
const DIGIT_X = [-136, -84, -18, 34];
const COLON = [[-38, -66], [-38, -42]];
const SEG_LOCAL = {
  a: [2.2, 1, 29.6, 9],
  g: [2.2, 25.5, 29.6, 9],
  d: [2.2, 50, 29.6, 9],
  f: [1, 12, 9, 22],
  b: [24, 12, 9, 22],
  e: [1, 37, 9, 22],
  c: [24, 37, 9, 22],
};
const SEG_ORDER = ["a", "b", "c", "d", "e", "f", "g"];
const SEG_MAP = { 0: "abcdef", 1: "bc", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg" };

const BOARD = { x: 40, y: 30, w: 64, d: 70, r: 3 };
const BOARD_TOP = 17.6;
const BOX = { x: -150, y: 50, w: 66, d: 42, r: 3 };
const BOX_TOP = 34;
const ROCKER = { x: -140, y: 58, w: 20, d: 12, r: 1.4 };
const BUTTON = [-118, 76];
const LED = [-108, 64];
const TRAY = { x: -20, y: 56, w: 44, d: 26, r: 2.4 };
const CELL_AT = [[74, -4.5], [84.5, -4.5], [74, 1.2], [84.5, 1.2]];
const SPARE_AT = [[-8, 64], [4, 70]];
const STRIP = { x: 98, y: -92, w: 8, d: 52, r: 1 };
