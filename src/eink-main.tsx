import { createRoot } from "react-dom/client";
import { FigureFrame, Footer } from "./site";

createRoot(document.getElementById("figure")!).render(
  <>
    <FigureFrame
      src="/figures/eink-panel.html"
      title="E-ink panel figure — why the picture stays without power"
      hint={
        <>
          <b>Enter</b> full refresh (with the flash) · <b>Space</b> partial update · click the
          rocker for power · click a segment to hand-paint it · click a capsule to shake its beads.
        </>
      }
    />
    <div className="chips">
      <a className="chip" href="/figures/eink-panel.html" target="_blank" rel="noreferrer">
        open the physical artifact ↗
      </a>
      <a className="chip" href="/figures/eink-panel-light.html" target="_blank" rel="noreferrer">
        paper theme ↗
      </a>
    </div>
    <Footer />
  </>,
);
