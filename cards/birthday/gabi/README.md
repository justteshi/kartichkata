# For Gabi

An interactive birthday card built with React, Vite and Motion.

```bash
npm install
npm run dev      # http://localhost:5173  (add #story to skip the intro)
npm run build    # static site in dist/, ready for any static host
npm run test:e2e # mobile + desktop layout and accessibility checks
npm run check    # production build, then the complete browser test suite
```

English story content is in `src/content.ts`, and English interface labels are in
`src/locales/en.ts`. The complete Bulgarian editorial draft is in `src/locales/bg.ts`.
Use the EN / БГ switch or `?lang=bg` / `?lang=en` before `#story` to preview either
language. The choice is remembered; on a first visit the browser language is used.
Switching languages keeps the current interactions and hunt progress.

English uses Fraunces; Bulgarian uses the Cyrillic-capable Literata serif. Inter
supports both scripts. The document language is set to `bg` for Bulgarian shaping.

The browser tests cover the failure modes most likely to regress on phones: horizontal
overflow, sections changing their document position while scrolling, keyboard access,
the non-canvas scratch-card fallback, and serious automated accessibility findings.
