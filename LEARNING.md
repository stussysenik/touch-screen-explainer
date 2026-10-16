- artifacts...

```
The long-term question, honestly
- The figures don't need React. They're artifacts (like a diagram you'd ship in a book) — already mobile-friendly (built to 390 px + reduced-motion spec), no life support required in 2030.
- The site around them is where 2026 DX belongs: pnpm dev, a landing, theming, room for Fig 3, 4, 5… That's a thin, ordinary web app that hosts the artifacts.
- The dumb-but-correct move: Vite + React shell, figures embedded as <FigureFrame> iframes over the finished HTML. Zero re-QA risk to verified art, real project, one command. The full React component port (path 2) is a separate, slower project — worth it only if you want these living inside a larger React app, not just served from one.
```
