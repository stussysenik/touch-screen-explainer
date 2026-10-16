import { createRoot } from "react-dom/client";
import { Footer, FigureGrid } from "./site";

const cards = [
  { href: "/touch/", shot: "/shots/touch-dark.png", title: "How a touch becomes a coordinate", badge: "interactive · dark", path: "figures/touch-panel.html" },
  { href: "/touch/?theme=light", shot: "/shots/touch-light.png", title: "How a touch becomes a coordinate", badge: "interactive · paper", path: "figures/touch-panel-light.html" },
  { href: "/eink/", shot: "/shots/eink-dark.png", title: "Why the still picture costs nothing", badge: "interactive · dark", path: "figures/eink-panel.html" },
  { href: "/eink/?theme=light", shot: "/shots/eink-light.png", title: "Why the still picture costs nothing", badge: "interactive · paper", path: "figures/eink-panel-light.html" },
];

createRoot(document.getElementById("figures")!).render(
  <>
    <FigureGrid cards={cards} />
    <Footer />
  </>,
);
