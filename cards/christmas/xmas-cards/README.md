# Mery Christmas

A small Christmas microsite for the annual Mery Christmas card. The 2026 envelope starts sealed, and the archive features the original cards from 2025, 2024, and 2023.

## Local setup

Use Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open the local URL Vite prints. For checks, run `npm run typecheck` and `npm run test`. Run `npm run build` to create the production files in `dist/`, and `npm run preview` to serve that build locally.

## Where things live

| Path | Purpose |
| --- | --- |
| `src/config/christmas.ts` | Years, reveal date, publication status, card artwork, and optional placeholder designs |
| `src/services/christmas.ts` | Featured selection, publication and countdown rules, and artwork fallback order |
| `src/components/` | Postcard rendering, featured envelope, viewer, archive, and snowfall |
| `src/styles/` | Shared tokens and styling for the stationery, featured delivery, and collection |
| `src/assets/` | Standalone SVG wordmarks, inlined by Vite to animate the hero lettering |
| `public/images/` | Botanical and postal illustrations, paper grain, and sharing artwork |
| `public/cards/` | Published artwork and optional thumbnails. Create the directory when adding the first file. |
| `tests/` | Date, publication, and fallback tests using Node’s test runner |

Fonts are served from the build. Snowfall is the only setting stored in the browser. The site uses no analytics, trackers, or cookies.

## Add an archive card

1. Place the original JPG, PNG, WebP, or AVIF in `public/cards/`. Preserve its natural aspect ratio.
2. Add a card with a unique year to the configuration. Set `status: 'published'`.
3. If you have a large original, add an optional thumbnail. The grid loads that file when it approaches the viewport, and the viewer loads the original when opened.

```ts
{
  year: 2022,
  title: 'The 2022 Christmas Card',
  description: 'The one with the very short Christmas tree.',
  image: 'cards/2022.webp',
  thumbnail: 'cards/2022-thumb.webp',
  imageAlt: 'A tiny decorated tree in a snowy garden',
  status: 'published',
}
```

The archive excludes the featured year, drafts, and cards whose publication dates are still in the future. It sorts from newest to oldest. A missing thumbnail falls back to the original. If the original is missing, the archive displays the optional `placeholder` design or a default illustrated postcard. Cards preserve their proportions in both the grid and viewer.

## Publish the featured card

1. Prepare the artwork privately and keep it outside `public/` and any publicly served location.
2. Keep the deployed card configured as a `draft` without artwork while it is a surprise.
3. At the intended time, add the final image to `public/cards/`, set the featured entry’s `image`, and change its status to `published`.
4. Run the tests and build, then deploy the updated `dist/` or trigger your hosting provider’s build. Open the production site and verify that the envelope opens into the original card.

Use an ISO timestamp with an explicit UTC offset or `Z`. The 2026 card unlocks at noon in Sofia on December 25 (`2026-12-25T12:00:00+02:00`, 10:00 UTC). If the featured card also has a `publicationDate`, the later timestamp governs delivery. After expiry the envelope stays sealed if the card is a draft or the original image cannot load.

Set `aiGenerated: true` on a card to show a small AI label beside its year in the viewer.

A browser countdown and a draft status control presentation only. A future-dated card in deployed assets can be retrieved before its reveal. Keep unpublished files out of the public build if they must remain secret.

## Set up the following Christmas

- Change `featuredYear` and `revealDate`, and add a draft entry for the new year.
- Keep the former featured entry published and retain its artwork so it moves into the archive automatically.
- Leave `establishedYear` at 2026 to preserve the footer’s founding date.

## Deploy to Vercel

Import the repository, select **Vite** as the framework preset, and set Node.js to 22 or newer. Use `npm run build` as the build command and `dist` as the output directory. The site requires no environment variables or server functions.

### Social sharing and search visibility

The default share image is `public/images/social-card.jpg` (1200 × 630). Before publishing, use your final absolute HTTPS image URL for `og:image` in `index.html`. If you replace the image, update its dimensions and alt text in the same file.

The site ships with `noindex, nofollow`. Remove or edit the robots meta tag in `index.html` if you want search engines to index it. Robots metadata is not access protection. Use your host’s access controls if the site is for invited visitors only.
