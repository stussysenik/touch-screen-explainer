import { createRoot } from "react-dom/client";
import { FigureFrame, Footer } from "./site";

createRoot(document.getElementById("figure")!).render(
  <>
    <FigureFrame
      src="/figures/touch-panel.html"
      title="Touch panel figure — how a touch becomes a coordinate"
      hint={
        <>
          <b>Keys 1–4</b> walk the story · <b>Space</b> taps the film · click the meter for a
          self-calibration sweep · an idle tour runs until you touch it.
        </>
      }
    />
    <div className="chips">
      <a className="chip" href="/figures/touch-panel.html" target="_blank" rel="noreferrer">
        open the physical artifact ↗
      </a>
      <a className="chip" href="/figures/touch-panel-light.html" target="_blank" rel="noreferrer">
        paper theme ↗
      </a>
    </div>
    <Footer />
  </>,
);
