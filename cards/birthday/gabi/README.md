# For Gabi

An interactive birthday card built with React, Vite and Motion.

```bash
pnpm install
pnpm dev:birthday-gabi # from the repository root; http://localhost:5174
pnpm --filter @kartichkata/birthday-gabi build # app-local dist/
pnpm --filter @kartichkata/birthday-gabi test:e2e # mobile + desktop checks
pnpm --filter @kartichkata/birthday-gabi check # build and browser tests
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

The card opens with the envelope, followed by five candles to blow out before the main card appears. Refresh and replay restart the introduction. Use `#story` for a direct content preview.

Sharing metadata lives in `index.html`; the language switch also updates browser-side titles and descriptions in both languages. Link previews default to Bulgarian because social crawlers read the static HTML. The app owns `public/social-preview.png` (1200×630), its editable SVG source, an SVG favicon, a 32px PNG fallback, and a 180px Apple touch icon.

Set the public `VITE_SITE_URL` build variable to this card’s production origin to generate absolute social-image, canonical, and Open Graph URLs. On Vercel, the config also accepts `VERCEL_PROJECT_PRODUCTION_URL`; without either value, asset URLs remain relative for local previews and no canonical URL is invented. See `.env.example`. The HTML robots directive and the Vercel `X-Robots-Tag` header remain `noindex, nofollow, noarchive`.

Each story chapter fills at least one stable viewport (`100svh`) and grows for longer content. Entrance animations start when the section reaches the upper quarter of the viewport; flower and mountain artwork also wait until mostly visible. Chapters remain in normal document flow, without forced scroll snapping.
