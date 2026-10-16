const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A capacitive touch panel on a test bench: a glass sample with a transparent ITO sensor grid of ten columns and seven rows, an XY gantry carrying a grounded robot fingertip, a controller board joined by ribbon cables, and a picofarad meter.",
  body: [plate(), board(), panel(), fpc(), sample(), meter(), post(), gantry()],
});

const STAGES = [
  {
    name: "A finger is a wire",
    plain: "Your body holds a tiny bit of electric charge. When a fingertip comes near the screen, that charge reaches out — and the screen can feel it. No press, no push.",
    precise: "A fingertip is a conductor at body potential. Touching the panel couples a fraction of a picofarad into the node beneath the glass — pressure and skin colour play no part.",
  },
  {
    name: "An invisible lace",
    plain: "Under the glass hides a see-through net of a clear metal, thinner than a hair. Where a row crosses a column, they weave a tiny invisible button.",
    precise: "A transparent indium-tin-oxide film carries drive columns; a second layer carries sense rows. Every crossing is a mutual capacitor — up to hundreds of sensors under one finger.",
  },
  {
    name: "The scan",
    plain: "The chip asks the net one question at a time: anyone on this row? It races through every row in a few thousandths of a second — far too fast for your eyes.",
    precise: "The controller strobes each column and reads every row: a full 10×7 frame in 8.2 ms, 122 frames a second, so even the quickest tap cannot slip between frames.",
  },
  {
    name: "The reading",
    plain: "Right where you touched, one little button whispers here! — quieter than a picofarad. The chip follows the whisper and turns it into a dot on the glass.",
    precise: "From the ΔC map the controller takes the strongest node, interpolates with its neighbours and reports x,y — finer than a millimetre — then filters hand jitter before the pointer moves.",
  },
];

const COL_JSON = Array.from({ length: COLS }, (_, index) => COL_AT(index));
const ROW_JSON = Array.from({ length: ROWS }, (_, index) => ROW_AT(index));

const css = `<style>
.tp-wrap{counter-reset:tp}
.tp-grid{transition:opacity .5s var(--anatomy-ease)}
.tp-wrap[data-stage="0"] .tp-grid{opacity:.42}
.tp-bus{fill:var(--anatomy-shade-2);stroke:var(--anatomy-lo);stroke-width:.5}
.tp-col{fill:none;stroke:var(--anatomy-lo);stroke-width:.7;transition:stroke .4s var(--anatomy-ease)}
.tp-wrap[data-stage="1"] .tp-col{stroke:var(--anatomy-mid)}
.tp-line{fill:none;stroke:var(--anatomy-lo);stroke-width:.6;transition:stroke .22s linear}
.tp-node{fill:var(--anatomy-shade-2);stroke:var(--anatomy-lo);stroke-width:.5;transition:fill .2s linear,stroke .2s linear}
.tp-row[data-scan] .tp-line{stroke:var(--anatomy-hi)}
.tp-row[data-scan] .tp-node{stroke:var(--anatomy-hi)}
.tp-node[data-hit]{fill:var(--anatomy-lit);stroke:var(--anatomy-lit)}
.tp-fpc{fill:none;stroke:var(--anatomy-mid);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.tp-needle{fill:none;stroke:var(--anatomy-hi);stroke-width:.9;stroke-linecap:round}
.tp-cap{fill:var(--anatomy-top);stroke:var(--anatomy-lo);stroke-width:.5}
.tp-wrap[data-stage="3"] .tp-bezel .iso-edge{stroke:var(--anatomy-lit)}
.tp-strap{fill:none;stroke:var(--anatomy-mid);stroke-width:.75}
.tp-led{fill:var(--anatomy-green);transition:opacity .16s linear}
.tp-glow{fill:var(--anatomy-green);opacity:.1;filter:blur(2.4px);transition:opacity .16s linear}
.tp-stages{margin:16px 0 40px;display:grid;gap:14px}
.tp-tabs{display:flex;flex-wrap:wrap;gap:8px}
.tp-tab{display:inline-flex;align-items:center;gap:9px;padding:8px 12px;border:1px solid var(--anatomy-lo);background:transparent;color:var(--anatomy-text);font:11px/1 var(--anatomy-mono);letter-spacing:.05em;text-transform:uppercase;cursor:pointer;border-radius:2px;transition:border-color .2s var(--anatomy-ease),color .2s var(--anatomy-ease)}
.tp-tab:hover{border-color:var(--anatomy-mid);color:var(--anatomy-strong)}
.tp-tab[aria-pressed="true"]{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.tp-num{display:grid;place-items:center;width:17px;height:17px;border:1px solid currentColor;border-radius:50%;font-size:10px;opacity:.75}
.tp-copy{display:grid;gap:7px;padding-left:13px;border-left:1px solid var(--anatomy-lo)}
.tp-plain{margin:0;font-size:14px;color:var(--anatomy-text);max-width:62ch}
.tp-precise{margin:0;font-size:11.5px;color:var(--anatomy-muted);font-family:var(--anatomy-mono);max-width:76ch}
.tp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.iso-stage{touch-action:pan-y}
.iso-stage:focus{outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
@media (max-width:560px){.tp-plain{font-size:13px}}
</style>`;

const stagesHtml = `
<section class="tp-stages" aria-label="How a touch becomes a coordinate">
  <div class="tp-tabs">
    ${STAGES.map((stage, index) => `<button class="tp-tab" type="button" data-step="${index}" aria-pressed="${index === 0}"><span class="tp-num">${index + 1}</span>${stage.name}</button>`).join("")}
  </div>
  <div class="tp-copy">
    <p class="tp-plain" data-plain>${STAGES[0].plain}</p>
    <p class="tp-precise" data-precise>${STAGES[0].precise}</p>
  </div>
</section>`;
