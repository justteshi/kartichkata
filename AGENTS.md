# Kartichkata agent conventions

## Scope and stack

- This is a personal, frontend-only project for personalized digital greeting cards for friends and family.
- Use React, TypeScript, Vite and pnpm Workspaces. Do not add a backend, database, Nx, Turborepo or unnecessary dependencies.
- Use Node.js 24 and the pnpm version pinned in root `package.json`. Keep exactly one root lockfile.
- Workspace patterns: `apps/*`, `cards/*/*`, `packages/*`. All workspace package names use `@kartichkata/` and must be unique. Keep applications private.

## Application boundaries

- `apps/website` is the public homepage for kartichkata.com. Keep it minimal until visual design is requested.
- The homepage must never contain a public card directory, links, routes, names, references or assets for individual personal cards. Do not create a Vite `public/` directory in the homepage; `publicDir` is disabled.
- Personal cards must be independent applications with their own dependencies, assets, configuration and build output. Never import another app or expose other cards through navigation or routes.
- Existing apps: `@kartichkata/website` at `apps/website` (5173), `@kartichkata/birthday-gabi` at `cards/birthday/gabi` (5174), `@kartichkata/na-gabi` at `cards/personal/na-gabi` (5175), and `@kartichkata/christmas-archive` at `cards/christmas/archive` (5176). Use strict ports.
- Preserve imported card designs, text, animations, music, images, fonts, assets and behavior. Preserve Christmas year-based navigation, viewer and reveal rules; the archive uses plain TypeScript, not React. Avoid component rewrites or dependency upgrades during infrastructure changes.
- Homepage domain: kartichkata.com; personal card: na-gabi.kartichkata.com; archive: xmas.kartichkata.com. Birthday domain is configured separately. All four directories are individual Vercel Root Directories.
- `packages` and `templates` are reserved; `scripts` contains the required workspace script guard. Do not implement speculative shared packages. Add shared code only when a concrete need exists, with explicit `workspace:*` dependencies.
- Future personal cards must include HTML robots `noindex, nofollow, noarchive` and a matching Vercel `X-Robots-Tag` header for every route. Exclude cards from public sitemaps. Indexing directives are not authentication.

## Development and deployment

- Keep strict TypeScript, functional React components and app-local ESLint/Vite/TypeScript configuration. Prefer simple code and minimal dependencies.
- Each app must implement `dev`, `build`, `lint` and `typecheck` scripts and be independently buildable. Output belongs in that app's `dist/`.
- Install dependencies in the workspace that uses them. Do not add app dependencies at the root or introduce nested lockfiles.
- Every application uses a separate Vercel project with the same GitHub repository and `main` branch, its own Root Directory and domain/subdomain. Use app-local build commands, never the recursive root build command in a Vercel project.
- Keep secrets out of frontend code, assets and `VITE_` variables. Ignore local environment files; document variable names with `.env.example` if needed.
- Update README when commands, architecture or deployment conventions change.

## Checks and authorization

- Run `pnpm install` (or `--frozen-lockfile` for verification), `pnpm -r list --depth -1`, `pnpm build`, `pnpm lint` and `pnpm typecheck` after relevant changes.
- Smoke-test affected applications locally. Resolve errors and report actual check results; do not claim unrun checks passed.
- Keep dependencies, generated files, caches and deployment state out of Git; track the root lockfile.
- Do not commit, push or deploy without the user's explicit approval.

## Migration compatibility

- Retain the scoped csstype override and framer-motion React-type peer extension in pnpm-workspace.yaml; they isolate React 18 cards from homepage React 19 types.
- The cards use TypeScript 5.9.3 for ESLint compatibility. Preserve pinned imported runtime dependencies unless an upgrade is required and explained.
- Only esbuild install scripts are approved. The optional @parcel/watcher source-build script is disabled in favor of its prebuilt binaries. Review new lifecycle scripts before approving them.
- Root commands must not silently skip missing workspace scripts. Keep scripts/verify-workspace-scripts.mjs aligned with workspace patterns.
- Use pnpm dev:website, dev:birthday-gabi, dev:na-gabi, dev:christmas or dev:all. Each app owns its Vercel config; card robots metadata and response headers must remain noindex/nofollow.
