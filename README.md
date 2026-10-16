# Touch screen, e-ink screen — two isometric explainers

Two standalone interactive SVG figures that explain display technologies as
bench-top test rigs. Open either HTML file in a browser; no build step needed
to view.

- `touch-panel/touch-panel.html` — Fig 1: how a touch becomes a coordinate.
  A grounded robot fingertip rides an XY gantry over a capacitive film;
  a controller scans a 10×7 ITO grid at 122 Hz while a picofarad meter
  watches one node's capacitance dip under the finger.
- `eink-page/eink-panel.html` — Fig 2: why the picture stays. A controller
  board drives a 7-segment e-ink clock (`07:45`); a cut corner exposes the
  stack — glass, microcapsule ink layer, pixel-electrode backplane — with
  live pigment beads. Space does a partial update, Enter a full refresh
  with the characteristic flash; the power switch proves the image survives
  with no power.

Append `-light.html` variants for the paper theme
(`touch-panel-light.html`, `eink-panel-light.html`).

## Viewing

The site is the publish vehicle (blog-ready, mobile-first, `dist/` static output):

```
pnpm install     # once
pnpm dev         # hot-reload dev server
pnpm build       # rebuild figures → stage into public/ → static site into dist/
pnpm preview     # serve dist/ as it will be served
```

Deploy `dist/` to any static host (GitHub Pages, Netlify, Cloudflare Pages).
The standalone artifacts also live at `dist/figures/*.html` — same byte-QA'd
files, link them anywhere or send one as a file.

A dependency-free fallback viewer (blocking watcher + rebuild, no site):

```
node scripts/view.mjs                 # http://127.0.0.1:4173
node scripts/view.mjs 0.0.0.0 4173    # exposed to the network
```

## Interacting

Both figures share one interaction language:

- Keys `1–4` walk a four-step story; each step swaps a plain-language line
  and a precise line under the figure.
- Pointer: touch figure — tap the film to move the fingertip there, click
  the meter for a self-calibration sweep. E-ink figure — click the rocker
  for power, the round button for a full refresh, a segment to hand-paint
  it, a capsule to shake its beads.
- Space / Enter trigger the figure's signature action (touch / self-cal;
  partial / full refresh).
- An idle tour loops until touched; everything freezes under
  `prefers-reduced-motion`; both fit a 390 px phone viewport.

## Building

Each figure is assembled from small part files (edit these, never the
output directly):

```
cd touch-panel && cat part-0*.mjs > build.mjs && node build.mjs && node build.mjs --light
cd eink-page   && cat part-0*.mjs > build.mjs && node build.mjs && node build.mjs --light
```

## Verifying

```
node scripts/lines.mjs touch-panel/touch-panel.html        # 0 floating ends
node scripts/lines.mjs eink-page/eink-panel.html
node scripts/capture.mjs touch-panel/touch-panel.html --out shots/x.png [--zoom x,y,w,h|--reduced|--width 390]
node scripts/drive.mjs eink-page/eink-panel.html --actions shots/eink-actions.json
```

Checks that must pass: line ends zero on both themes, console clean, keys /
clicks / reduced-motion / phone width behave, close-up zooms read at 4×.

## Layout

```
touch-panel/part-01..09.mjs   Fig 1 source (constants, projection, plate,
                              panel grid, board+FPC, sample, meter, gantry,
                              stages+CSS, live script A/B)
eink-page/part-01..09.mjs     Fig 2 source (constants, projection, plate,
                              control box, driver board, notched panel stack,
                              cutaway capsules, wiring, stages+CSS, live A/B)
kit/                          copied iso-kit + lathe kit
scripts/                      capture, drive, lines, inline-kit, chrome-port,
                              figures (stage artifacts for the site), view
index.html, touch/, eink/     site pages (static prose + React islands)
src/                          site shell: React islands + CSS
public/                       staged artifacts + captures (input to dist/)
shots/                        final captures + drive action scripts
```

Built with the `anatomy` skill; see `references/explain.md` there for the
explanation pattern these figures follow.
