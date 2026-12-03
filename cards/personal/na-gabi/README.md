# For Gabi

An interactive birthday card built with React, Vite and Motion.

```bash
npm install
npm run dev      # http://localhost:5173  (add #story to skip the intro)
npm run build    # static site in dist/, ready for any static host
npm run test:e2e # mobile + desktop layout and accessibility checks
npm run check    # production build, then the complete browser test suite
```

The card currently displays Bulgarian. Set `ENABLE_ENGLISH` to `true` in
`src/i18n.tsx` to re-enable English and the language switch. The saved letter
text in both languages is in `letter-text.md`.

The browser tests cover the failure modes most likely to regress on phones: horizontal
overflow, sections changing their document position while scrolling, keyboard access,
the non-canvas scratch-card fallback, and serious automated accessibility findings.
