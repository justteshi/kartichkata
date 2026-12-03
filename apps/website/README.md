# Homepage identity

The public homepage is an independent, bilingual editorial page. All illustrated cards are fictional artwork created for this homepage. Do not reuse personal card content or add a gallery of real cards.

## Brand system

- **Wordmark:** original path-drawn lowercase lettering with a full stop. The folded-paper symbol combines the outline of a postcard, an envelope seam and a turned corner. Both marks are independent SVGs with light and dark variants in `static/brand/`.
- **Palette:** paper `#f5f2e9`, ink `#302f2a`, burgundy `#763c44`, forest `#263f35`, muted ink `#68655d`. Tokens live at the start of `src/styles.css`.
- **Typography:** Cormorant Garamond 500, upright and italic, for expressive editorial headlines; Manrope 400–700 for supporting copy. Both are self-hosted WOFF2 with Latin and Cyrillic coverage and bundled OFL licenses. Fonts are processed by Vite from `src/fonts.css`.
- **Illustration:** thin, imperfect-feeling line work, orbital sun, botanical drawing and geometric postal details. Decorative elements are hidden from assistive technology.
- **Layout:** generous vertical spacing, fine rules, square paper edges, soft offset paper shadows. Desktop compositions become a single editorial column on phones, while the process notes become a two-column arrangement.
- **Motion:** one paper entrance, brief section reveals, restrained hover movement and a reversible envelope interaction. No scroll hijacking, tracking or perpetual animation. Reduced-motion mode removes transitions and animations.

## Application details

`src/copy.ts` owns Bulgarian and English copy. Bulgarian is the first-visit default. The `kartichkata-language` local-storage preference is optional; the page works with storage blocked. Language selection updates document language, title, description and social metadata. Canonical and sharing URLs always point only to the public homepage.

`publicDir` stays disabled. The small `homepage-assets` Vite plugin serves only files in this app's `static/` directory during development and emits the branding/SEO assets during builds. Fonts are emitted by Vite's normal CSS pipeline. There are no imports or assets from other applications.

- `pnpm dev` from this directory starts port 5173.
- `pnpm build`, `pnpm lint`, `pnpm typecheck` run the app's production checks.
- `static/robots.txt` allows indexing; `static/sitemap.xml` contains only the homepage.
- `static/brand/social.svg` is the editable sharing artwork; `social.png` is the 1200×630 sharing image. Regenerate the PNG if changing the artwork.
- `static/favicon.svg` uses the standalone paper mark.

No new runtime or development dependencies were added. There are no production environment variables, external font requests, contact forms, commercial functions or analytics.

## Design verification

The production build was checked in Chromium and Playwright WebKit (Safari's engine). Bulgarian and English layouts were checked at 320, 390, 768, 1024 and 1440 pixels. Checks covered persisted language selection, document/social metadata, skip-link keyboard focus, envelope activation and its screen-reader announcement, reduced motion, font loading, missing assets and browser errors. Axe reported no violations in Bulgarian desktop and English mobile checks. No horizontal overflow was found.

All workspace production builds, linting and TypeScript checks passed. Built SVG/XML assets were parsed, the social PNG was verified at 1200×630, the sitemap was checked for exactly one public URL, and generated text assets were scanned for private card references. No personal-card applications, dependency manifests, root lockfile or workspace configuration were changed.
