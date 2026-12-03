# Kartichkata

Kartichkata (kartichkata.com) is a personal creative project for creating personalized digital greeting cards for friends and family. This frontend-only monorepo uses React, TypeScript, Vite, pnpm Workspaces and separate Vercel projects. There is no backend or database.

## Architecture

```text
apps/website/       Public placeholder homepage (@kartichkata/website)
cards/birthday/    Future independent birthday applications
cards/personal/    Future independent personal applications
cards/christmas/   Future independent Christmas applications
packages/          Reserved for shared packages when actually needed
templates/         Reserved for future starter templates
scripts/           Reserved for future repository utilities
```

Workspace patterns are `apps/*`, `cards/*/*` and `packages/*`. There is one root `pnpm-lock.yaml`. Empty directories are tracked with `.gitkeep`; they are not applications or workspace packages.

Every application owns its dependencies, TypeScript and Vite configuration, assets and build output. Applications must not import each other. No shared packages are implemented yet. Future shared dependencies must be explicitly declared using `workspace:*` and use the `@kartichkata/` namespace.

The public homepage contains only the project name and description. It must never become a card directory or contain links, routes, names or references to personal cards. Its Vite public directory is disabled. Card assets belong exclusively to their own applications.

These existing applications will be migrated separately; this initialization does not create or migrate them:

- `cards/birthday/gabi`
- `cards/personal/na-gabi`
- `cards/christmas/archive`

## Local development

Use Node.js 24 LTS and the installed pnpm version pinned in root `package.json` (`12.26.0`). Ensure pnpm is on your shell PATH. If using Corepack, enable its pnpm shim first; the `packageManager` field selects the repository version.

From the repository root:

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite (normally http://localhost:5173). There are no required environment variables.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the public website |
| `pnpm dev:all` | Start all workspace dev servers in parallel |
| `pnpm build` | Build all workspaces recursively |
| `pnpm lint` | Lint all workspaces, treating warnings as failures |
| `pnpm typecheck` | Check TypeScript in all workspaces |
| `pnpm -r list --depth -1` | Show discovered workspace packages |
| `pnpm --filter @kartichkata/website dev` | Start only the website |
| `pnpm --filter @kartichkata/website build` | Independently build the website |
| `pnpm --filter @kartichkata/website preview` | Preview its production build |

You can also run `pnpm build` from `apps/website`. Vite writes output to that application's `dist/`. When running several servers, give each a distinct port, for example `pnpm --filter @kartichkata/website dev --port 5173`.

Install dependencies into the application that uses them:

```sh
pnpm --filter @kartichkata/website add <dependency>
pnpm --filter @kartichkata/website add -D <dev-dependency>
```

Commit manifest changes together with the root lockfile. Do not generate per-application lockfiles or mix package managers. Use `pnpm install --frozen-lockfile` for reproducible CI installs. Build-time environment variables prefixed with `VITE_` are public: never use them for secrets.

## Adding a card later

1. Create `cards/<category>/<slug>/` with a unique package name such as `@kartichkata/birthday-example`. Do not create the pending migration applications until their migration is requested.
2. Add its own React/TypeScript/Vite setup, `index.html`, source, assets and configuration. Implement `dev`, `build`, `lint` and `typecheck` scripts. Keep output in its local `dist/` and use strict TypeScript.
3. Add dependencies to that package and run `pnpm install` at the repository root. Confirm workspace discovery and run its filtered checks and production build.
4. Keep the card self-contained. Do not link it from the homepage, create a public card catalog, or expose another card through navigation, routes, imports or bundled assets.
5. Discourage indexing with `<meta name="robots" content="noindex, nofollow, noarchive" />` in the card's HTML and a Vercel `X-Robots-Tag: noindex, nofollow, noarchive` response header covering `/(.*)`. Verify headers after deployment. Do not include cards in public sitemaps. A `robots.txt` disallow alone cannot reliably prevent indexing; crawlers need to read the noindex directive.
6. Configure its own Vercel project and domain as described below.

Indexing directives are advisory, not access control. A public deployment can be opened by anyone with its URL; do not put secrets or sensitive private material in frontend assets or a public repository.

## Vercel deployment

Each application is a separate Vercel project connected to the same GitHub repository and the same production branch, `main`. Root Directory is a Vercel project setting, not a `vercel.json` property. No deployment has been created by this setup.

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

`apps/website/vercel.json` supplies the Vite preset, app-local build command and output directory. Future apps should own their deployment configuration and indexing headers. No rewrites between applications or repository-wide deploy command are needed. Add SPA fallback rewrites only if an app later introduces client-side routes.

Assign the main domain to the website project and a separate domain/subdomain to each card project. Builds, previews, environment variables, deployment history and rollbacks are managed per project. Enable Vercel's **Skip deployment** option for unaffected projects where available; changes to global configuration can still trigger multiple projects. Do not use a root command that builds every app as an individual project's build command.

See the official [Vercel monorepo documentation](https://vercel.com/docs/monorepos) and [build configuration documentation](https://vercel.com/docs/builds/configure-a-build).

## Verification and generated files

Before submitting changes, install dependencies, confirm workspace discovery, run `pnpm build`, `pnpm lint` and `pnpm typecheck`, then smoke-test the affected app locally. No test framework is installed for this placeholder.

Git ignores dependencies, build output, caches, logs, local Vercel state, environment files and IDE files. Keep the root lockfile tracked. Never commit, push or deploy without explicit approval.
