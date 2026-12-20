# Божури за Габи

Independent React/Vite card, migrated from `peony.html` preserving its flower geometry, animation and petal text. The page shows the “For Gabi” dedication and “Tap a flower to read it” above the scene, with a handwritten signature in the bottom center.

Run `pnpm dev:bozhuri-za-gabi` from the repository root (strict port 5177). From this directory use `pnpm build`, `pnpm lint`, `pnpm typecheck` or `pnpm preview`.

- `src/App.tsx`: page markup and scene lifecycle.
- `src/styles.css`: original styles.
- `src/peonies.js`: original procedural Three.js scene and interactions, with event and GPU cleanup on unmount. This imported JavaScript module is kept intact for visual compatibility; the React application uses strict TypeScript.
- `index.html`: metadata, Google Fonts and Vite entry point.

Three.js is pinned to the original r128 version and bundled locally instead of loaded from a CDN. Cormorant Garamond still loads from Google Fonts. The sentence input remains hidden as in the original. The loading message respects its hidden state. Drag, wheel/pinch/keyboard zoom, petal picking and Escape dismissal are retained. The original heading and pause/zoom buttons have been removed; the bouquet rotates automatically.

For Vercel, use `cards/personal/bozhuri-za-gabi` as its own Root Directory, `pnpm run build` and `dist`. Configure its domain separately. HTML and response headers request `noindex, nofollow, noarchive` on every route.

## Open notifications

On the production domain, the card sends an empty POST to `/api/notify` after three continuous seconds in a visible tab. A successful request starts a 30-minute cooldown in that browser's local storage. With storage blocked, suppression lasts only for the current page. Flower taps do not send events. The notification indicates a page open and cannot identify the visitor.

1. In this card's Vercel project, add `PUSHOVER_USER_KEY` and `PUSHOVER_APP_TOKEN` as [Secrets](https://vercel.com/docs/environment-variables/sensitive-environment-variables) scoped to **Production**. Use the user key from the [Pushover dashboard](https://pushover.net/) and the token for a [registered application](https://pushover.net/apps/build). Never prefix them with `VITE_`.
2. Ensure Vercel's system environment variables are enabled. The function requires `VERCEL_ENV=production`. If the domain changes, update the origin in both `src/watchCardOpen.ts` and `api/notify.ts` and the test fixture.
3. Configure a [Vercel Firewall rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for POST requests to `/api/notify`, for example 3 requests per IP per 10 minutes. The endpoint is public and the Origin header can be forged. Each warm instance also limits sends to one attempt per 30 seconds, which may suppress simultaneous opens.
4. Deploy the card with the new variables. Local development and preview domains do not send alerts. Opening the production page yourself can trigger a real notification.

The function sends a fixed title and message to Pushover without forwarding visitor data. It requires no database. From this directory, run `node --test tests/notify.test.mjs` with Node 24 to test the function using fake credentials and a mocked provider.

## Metadata and assets

Production URL: https://bozhuri-za-gabi.kartichkata.com/. `index.html` includes the Bulgarian title and description, canonical URL, Open Graph and Twitter sharing metadata. The page language stays English to match its visible hint and petal text.

`public/social-preview.jpg` is a 1200×630 capture of the actual flower scene. The app-local SVG/PNG peony favicons, Apple touch icon and 192/512px manifest icons share the scene’s pink/green palette. `public/site.webmanifest` supplies the card name and theme colors. If the domain changes, update the canonical, Open Graph and Twitter absolute URLs together. Card indexing protections remain in HTML and `vercel.json`; no public sitemap entry is added.

The dedication uses Literata, matching the na-gabi card. Signature GIF/PNG assets are copied into this app’s own `public/images/`; reduced-motion preferences select the static PNG.
