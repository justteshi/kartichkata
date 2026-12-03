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
- Do not create or migrate `cards/birthday/gabi`, `cards/personal/na-gabi` or `cards/christmas/archive` until explicitly requested.
- `packages`, `templates` and `scripts` are reserved. Do not implement speculative shared packages. Add shared code only when a concrete need exists, with explicit `workspace:*` dependencies.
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
