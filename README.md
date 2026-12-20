# Kartichkata

Kartichkata (kartichkata.com) is a personal creative project for creating personalized digital greeting cards for friends and family. The monorepo uses React, TypeScript, Vite, pnpm Workspaces and separate Vercel projects. The apps are static except for one [Pushover notification function](cards/personal/bozhuri-za-gabi/README.md#open-notifications) in the peony card. There is no database.

## Architecture

| Application / workspace | Directory | Dev port | Domain |
| --- | --- | --- | --- |
| `@kartichkata/website` | `apps/website` | 5173 | `kartichkata.com` |
| `@kartichkata/birthday-gabi` | `cards/birthday/gabi` | 5174 | To be configured separately |
| `@kartichkata/na-gabi` | `cards/personal/na-gabi` | 5175 | `na-gabi.kartichkata.com` |
| `@kartichkata/bozhuri-za-gabi` | `cards/personal/bozhuri-za-gabi` | 5177 | `bozhuri-za-gabi.kartichkata.com` |
| `@kartichkata/xmas-cards` | `cards/christmas/xmas-cards` | 5176 | `xmas.kartichkata.com` |

`packages/`, `templates/` and `scripts/` are reserved for concrete needs. The scripts directory contains a workspace script guard.

Workspace patterns are `apps/*`, `cards/*/*` and `packages/*`. There is one root `pnpm-lock.yaml`. Empty directories are tracked with `.gitkeep`; they are not applications or workspace packages.

Every application owns its dependencies, TypeScript and Vite configuration, assets and build output. Applications must not import each other. No shared packages are implemented yet. Future shared dependencies must be explicitly declared using `workspace:*` and use the `@kartichkata/` namespace.

The public homepage contains only the project name and description. It must never become a card directory or contain links, routes, names or references to personal cards. Its Vite public directory is disabled. Card assets belong exclusively to their own applications.

The imported cards retain their original components, styles, content, assets and interactions. The Christmas archive remains a plain TypeScript/Vite application, including its year-based collection and viewer; it has not been rewritten in React.

## Local development

Use Node.js 24.23.0 (24 LTS) and the installed pnpm version pinned in root `package.json` (`12.26.0`). Ensure pnpm is on your shell PATH. If using Corepack, enable its pnpm shim first; the `packageManager` field selects the repository version.

From the repository root:

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite (normally http://localhost:5173). None of the five apps requires environment variables. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` is an optional browser-test override, not a production requirement.

| Command | Purpose |
| --- | --- |
| `pnpm dev` / `pnpm dev:website` | Start the homepage on 5173 |
| `pnpm dev:birthday-gabi` | Start the birthday card on 5174 |
| `pnpm dev:na-gabi` | Start the personal card on 5175 |
| `pnpm dev:christmas` | Start the archive on 5176 |
| `pnpm dev:bozhuri-za-gabi` | Start the peony card on 5177 |
| `pnpm dev:all` | Start all workspace dev servers in parallel |
| `pnpm build` | Build all workspaces recursively |
| `pnpm lint` | Lint all workspaces, treating warnings as failures |
| `pnpm typecheck` | Check TypeScript in all workspaces |
| `pnpm -r list --depth -1` | Show discovered workspace packages |
| `pnpm --filter @kartichkata/website dev` | Start only the website |
| `pnpm --filter @kartichkata/website build` | Independently build the website |
| `pnpm --filter @kartichkata/website preview` | Preview its production build |

You can also run `pnpm build` from `apps/website`. Vite writes output to that application's `dist/`. All apps have their assigned ports and `strictPort: true`; an occupied port fails instead of silently switching. Root build, lint, typecheck and dev:all commands validate that every workspace has the required script before pnpm runs them.

Install dependencies into the application that uses them:

```sh
pnpm --filter @kartichkata/website add <dependency>
pnpm --filter @kartichkata/website add -D <dev-dependency>
```

Commit manifest changes together with the root lockfile. Do not generate per-application lockfiles or mix package managers. Use `pnpm install --frozen-lockfile` for reproducible CI installs. Build-time environment variables prefixed with `VITE_` are public: never use them for secrets.

## Adding a card later

1. Create `cards/<category>/<slug>/` with a unique package name such as `@kartichkata/birthday-example`. Preserve existing cards when adding a new one.
2. Add its own React/TypeScript/Vite setup, `index.html`, source, assets and configuration. Implement `dev`, `build`, `lint` and `typecheck` scripts. Keep output in its local `dist/` and use strict TypeScript.
3. Add dependencies to that package and run `pnpm install` at the repository root. Confirm workspace discovery and run its filtered checks and production build.
4. Keep the card self-contained. Do not link it from the homepage, create a public card catalog, or expose another card through navigation, routes, imports or bundled assets.
5. Discourage indexing with `<meta name="robots" content="noindex, nofollow, noarchive" />` in the card's HTML and a Vercel `X-Robots-Tag: noindex, nofollow, noarchive` response header covering `/(.*)`. Verify headers after deployment. Do not include cards in public sitemaps. A `robots.txt` disallow alone cannot reliably prevent indexing; crawlers need to read the noindex directive.
6. Configure its own Vercel project and domain as described below.

Indexing directives are advisory, not access control. A public deployment can be opened by anyone with its URL; do not put secrets or sensitive private material in frontend assets or a public repository.

## Vercel deployment

Each application is a separate Vercel project connected to the same GitHub repository and the same production branch, `main`. Root Directory is a Vercel project setting, not a `vercel.json` property. The homepage is already deployed. This migration does not deploy applications or modify remote project settings. Use the exact app directories and domains in the architecture table.

| Setting | Website | Future card |
| --- | --- | --- |
| Root Directory | `apps/website` | `cards/<category>/<slug>` |
| Framework preset | Vite | Vite |
| Production branch | `main` | `main` |
| Build Command | `pnpm run build` | `pnpm run build` |
| Output Directory | `dist` | `dist` |
| Node.js | 24.x | 24.x |
| Domain | `kartichkata.com` | Its own domain or subdomain |

Import the same GitHub repository once per application and select that project's root directory. Let Vercel detect pnpm from the root lockfile and `packageManager`; use the pinned version (enable Corepack in the build environment if required). Install the workspace with the root lockfile; if overriding installation, run `pnpm install --frozen-lockfile` with the repository workspace available. Enable inclusion of files outside the Root Directory when needed for workspace installation or future shared packages. Never copy a lockfile into an app directory.

`apps/website/vercel.json` supplies the Vite preset, app-local build command and output directory. Each migrated card has its own `vercel.json` using the same build settings plus an `X-Robots-Tag` header for every path. No imported `vercel.json` or custom server routing rules existed. Existing relative Vite base paths, asset paths, hash links and Christmas viewer navigation are retained. No rewrites between applications or repository-wide deploy command are needed. Add SPA fallback rewrites only if an app later introduces client-side routes.

Assign the main domain to the website project and a separate domain/subdomain to each card project. Builds, previews, environment variables, deployment history and rollbacks are managed per project. Enable Vercel's **Skip deployment** option for unaffected projects where available; changes to global configuration can still trigger multiple projects. Do not use a root command that builds every app as an individual project's build command.

See the official [Vercel monorepo documentation](https://vercel.com/docs/monorepos) and [build configuration documentation](https://vercel.com/docs/builds/configure-a-build).

## Verification and generated files

Before submitting changes, install dependencies, confirm workspace discovery, run `pnpm build`, `pnpm lint` and `pnpm typecheck`, then smoke-test the affected app locally. No test framework is installed for this placeholder.

Git ignores dependencies, build output, caches, logs, local Vercel state, environment files and IDE files. Keep the root lockfile tracked. Never commit, push or deploy without explicit approval.

## Migration dependency notes

The imported npm lockfiles were inspected before consolidation. Existing direct dependency versions are pinned to their resolved npm versions: React/React DOM 18.3.1 and motion 11.18.2 in both React cards, Vite 8.3.8/plugin-react 6.3.0 in those cards, and Vite 7.3.8/Sass 1.108.2 with the original font/icon versions in the archive. The homepage retains its existing manifest and resolved direct versions. Transitive packages are resolved in the single pnpm lockfile.

The React cards' TypeScript 7.0.2 compiler was changed to 5.9.3 for compatibility with the newly added ESLint tooling. ESLint 9.39.5, typescript-eslint 8.74.0, @eslint/js and globals are app-local development dependencies; no runtime library was upgraded. ESLint currently emits an upstream deprecation notice, but checks pass.

The workspace restores the cards' locked `csstype` 3.2.3 through a scoped override. A package extension declares motion 11's missing React type peer so React 18 cards do not accidentally resolve the homepage's React 19 types. Keep these compatibility fixes until intentionally updating motion/types together.

Only esbuild's required binary setup script is allowed. Sass's optional `@parcel/watcher` source-build script is explicitly disabled because prebuilt binaries are available; no other install scripts are approved. Application-level npm locks and the redundant root npm lock are removed after successful installation.

The imported React cards retain their Playwright suites (`pnpm --filter @kartichkata/birthday-gabi test:e2e` and `pnpm --filter @kartichkata/na-gabi test:e2e`); install the matching Playwright browser or use the optional executable override. The archive retains its Node test suite (`pnpm --filter @kartichkata/xmas-cards test`). Browser reports and results are ignored.

### Migration verification

All four workspaces were discovered, installed with `--frozen-lockfile`, built independently and through the root build, linted and type-checked. All dev servers started simultaneously on 5173–5176. Chromium smoke checks passed against both dev servers and production output with no JavaScript runtime errors; the Christmas viewer advanced from 2025 to 2024. All 31 public asset files matched production copies byte-for-byte, and bundled Christmas fonts were emitted. Homepage production asset filenames remained unchanged.

Na Gabi's imported browser suite passed all 6 tests. The birthday suite passed 12 of 14: both device variants of `tests/language.spec.ts:20` expect “Мила Габи,”, while the unchanged imported Bulgarian letter starts “Габи,”. This is a pre-existing test/content mismatch; neither copy nor test assertions were changed. The Christmas Node suite passed. Source, styles and original asset hashes were checked against the imported baseline; none changed.

These checks ran with pnpm 12.26.0 and the IDE shell's Node 24.22.1. Node 24.23.0 is the intended local version but was not available on this shell's PATH. Browser tests used an already installed Chromium through `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. No remote repository, Vercel setting or deployment was changed.
