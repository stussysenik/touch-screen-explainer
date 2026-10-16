const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "An e-ink panel on a test bench: a display over a bezel whose front-right corner is cut away to reveal the ink layer — microcapsules of black and white pigment standing on pixel electrode pads; below sit a controller board joined by a ribbon cable, a power box with a rocker switch and refresh button, and a tray of spare capsules.",
  body: [plate(), panel(), cutaway(), controlBox(), driverBoard(), props()],
});

const STAGES = [
  {
    name: "Tiny ink tanks",
    plain: "Inside the screen sit millions of tiny tanks. Each one holds black beads and white beads floating in clear oil. A little electric push decides which colour floats to the front: white beads up, and the tank looks white; black beads up, and it looks dark.",
    precise: "Each pixel is a microcapsule of electrophoretic fluid. A field across the cell — from the transparent front electrode to a pixel electrode on the backplane — drags the charged pigment: the beads pressed against the glass give the pixel its colour.",
  },
  {
    name: "A million tanks",
    plain: "The screen is a wall of these tanks, packed thousands across. To draw the clock, the chip fills in tanks one after another — the picture is painted tank by tank, fast enough that your eye sees it appear whole.",
    precise: "An active matrix addresses the capsules row by row through gate and source drivers. The controller writes a voltage waveform that flips each capsule; here the clock patches turn on in sequence, the way the image is written on a real panel.",
  },
  {
    name: "It remembers",
    plain: "Cut the power and the picture stays. The beads have nowhere to swim, so the clock keeps resting on the glass — no battery needed to hold it. Only changing the picture costs energy.",
    precise: "Electrophoretic cells are bistable: pigment keeps its position against the electrode without any holding voltage. The panel draws power only while a new image is written — this is why e-readers last weeks on one charge.",
  },
  {
    name: "The slow paint swap",
    plain: "Changing the page is slow, and the screen blinks dark, then bright, then settles on the new picture. That blink is the panel shaking loose the old beads so no ghost of the last page stays behind.",
    precise: "A full refresh writes a clearing waveform — inverting the whole panel twice — before the new frame, removing DC imbalance and ghosting. A partial update repaints only the changed patches: faster, but residue slowly builds.",
  },
];

const css = `<style>
.ep-wrap{counter-reset:ep}
.ep-seg{fill:#e9e9ee;stroke:var(--anatomy-lo);stroke-width:.5;transition:fill .22s linear,opacity .5s var(--anatomy-ease)}
.ep-seg[data-on]{fill:#1b1b20;stroke:var(--anatomy-mid)}
.ep-wrap[data-flash="1"] .ep-seg{fill:#1b1b20}
.ep-wrap[data-flash="2"] .ep-seg{fill:#e9e9ee}
.ep-wrap[data-stage="0"] .ep-seg{opacity:.4}
.ep-margin{fill:none;stroke:var(--anatomy-lo);stroke-width:.5}
.ep-fluid{fill:none;stroke:#17171b;stroke-width:2.4;stroke-linecap:round}
.ep-ball{stroke:var(--anatomy-lo);stroke-width:.4;transition:fill .25s linear}
.ep-ball[data-b="0"]{fill:#f6f6f8}
.ep-ball[data-b="1"]{fill:#17171b}
.ep-btn{fill:var(--anatomy-hi);transition:fill .15s linear}
.ep-powdot{fill:var(--anatomy-lo);transition:fill .2s linear}
.ep-wrap[data-power="on"] .ep-powdot[data-side="on"]{fill:var(--anatomy-lit)}
.ep-wrap[data-power="off"] .ep-powdot[data-side="off"]{fill:var(--anatomy-lit)}
.ep-led{fill:var(--anatomy-green);transition:opacity .2s linear}
.ep-glow{fill:var(--anatomy-green);opacity:.08;filter:blur(2.4px);transition:opacity .2s linear}
.ep-etch{fill:var(--anatomy-muted);font-family:var(--anatomy-mono)}
.ep-tick{fill:none;stroke:var(--anatomy-lo);stroke-width:.6}
.ep-wire{fill:none;stroke:var(--anatomy-mid);stroke-width:1.6;stroke-linecap:round}
.ep-fpc{fill:none;stroke:var(--anatomy-mid);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.ep-stages{margin:16px 0 40px;display:grid;gap:14px}
.ep-tabs{display:flex;flex-wrap:wrap;gap:8px}
.ep-tab{display:inline-flex;align-items:center;gap:9px;padding:8px 12px;border:1px solid var(--anatomy-lo);background:transparent;color:var(--anatomy-text);font:11px/1 var(--anatomy-mono);letter-spacing:.05em;text-transform:uppercase;cursor:pointer;border-radius:2px;transition:border-color .2s var(--anatomy-ease),color .2s var(--anatomy-ease)}
.ep-tab:hover{border-color:var(--anatomy-mid);color:var(--anatomy-strong)}
.ep-tab[aria-pressed="true"]{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.ep-num{display:grid;place-items:center;width:17px;height:17px;border:1px solid currentColor;border-radius:50%;font-size:10px;opacity:.75}
.ep-copy{display:grid;gap:7px;padding-left:13px;border-left:1px solid var(--anatomy-lo)}
.ep-plain{margin:0;font-size:14px;color:var(--anatomy-text);max-width:62ch}
.ep-precise{margin:0;font-size:11.5px;color:var(--anatomy-muted);font-family:var(--anatomy-mono);max-width:76ch}
.ep-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.iso-stage{touch-action:pan-y}
.iso-stage:focus{outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
@media (max-width:560px){.ep-plain{font-size:13px}}
</style>`;

const stagesHtml = `
<section class="ep-stages" aria-label="How an e-ink panel keeps its picture">
  <div class="ep-tabs">
    ${STAGES.map((stage, index) => `<button class="ep-tab" type="button" data-step="${index}" aria-pressed="${index === 0}"><span class="ep-num">${index + 1}</span>${stage.name}</button>`).join("")}
  </div>
  <div class="ep-copy">
    <p class="ep-plain" data-plain>${STAGES[0].plain}</p>
    <p class="ep-precise" data-precise>${STAGES[0].precise}</p>
  </div>
</section>`;
