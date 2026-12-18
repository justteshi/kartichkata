# Божури за Габи

Independent React/Vite card, migrated from `peony.html` preserving its flower geometry, animation and petal text. The page shows the “For Gabi” dedication and “Tap a flower to read it” above the scene, with a handwritten signature in the bottom center.

Run `pnpm dev:bozhuri-za-gabi` from the repository root (strict port 5177). From this directory use `pnpm build`, `pnpm lint`, `pnpm typecheck` or `pnpm preview`.

- `src/App.tsx`: page markup and scene lifecycle.
- `src/styles.css`: original styles.
- `src/peonies.js`: original procedural Three.js scene and interactions, with event and GPU cleanup on unmount. This imported JavaScript module is kept intact for visual compatibility; the React application uses strict TypeScript.
- `index.html`: metadata, Google Fonts and Vite entry point.

Three.js is pinned to the original r128 version and bundled locally instead of loaded from a CDN. Cormorant Garamond still loads from Google Fonts. The sentence input remains hidden as in the original. The loading message respects its hidden state. Drag, wheel/pinch/keyboard zoom, petal picking and Escape dismissal are retained. The original heading and pause/zoom buttons have been removed; the bouquet rotates automatically.

For Vercel, use `cards/personal/bozhuri-za-gabi` as its own Root Directory, `pnpm run build` and `dist`. Configure its domain separately. HTML and response headers request `noindex, nofollow, noarchive` on every route.

## Metadata and assets

Production URL: https://bozhuri-za-gabi.kartichkata.com/. `index.html` includes the Bulgarian title and description, canonical URL, Open Graph and Twitter sharing metadata. The page language stays English to match its visible hint and petal text.

`public/social-preview.jpg` is a 1200×630 capture of the actual flower scene. The app-local SVG/PNG peony favicons, Apple touch icon and 192/512px manifest icons share the scene’s pink/green palette. `public/site.webmanifest` supplies the card name and theme colors. If the domain changes, update the canonical, Open Graph and Twitter absolute URLs together. Card indexing protections remain in HTML and `vercel.json`; no public sitemap entry is added.

The dedication uses Literata, matching the na-gabi card. Signature GIF/PNG assets are copied into this app’s own `public/images/`; reduced-motion preferences select the static PNG.
