# FORMA — Architecture & Interiors

A responsive architecture portfolio built with headless WordPress and Next.js. FORMA is a fictional studio. Its four projects are unbuilt design concepts illustrated with generated imagery, and its journal contains four original articles.

![FORMA desktop homepage with the Copper project button and courtyard hero](docs/screenshots/home-hero-desktop.png)

## What it demonstrates

- An editorial homepage, projects index and journal, with reusable detail pages for individual projects and articles.
- WordPress editing for homepage copy and imagery, project metadata and featured selection, and journal content.
- Responsive layouts, keyboard navigation, optimized images, page metadata and a sitemap.

The Next.js 16 App Router frontend uses React, TypeScript and Tailwind CSS 4. Docker Compose runs WordPress and MariaDB locally. The theme-independent `forma-content` plugin registers Projects and ACF Free fields. Next.js reads published pages, posts, projects and media from the WordPress REST API at request time, with approximately 60-second revalidation.

## Start locally

Requires Node.js 22.13 or later in the 22.x line, or Node 24 and above, npm, Docker with Compose v2 and Internet access for the initial image, plugin and package downloads.

1. Copy `.env.example` to `.env` and set unique local values for all three passwords. On PowerShell, use `Copy-Item .env.example .env`.
2. Run the following from the repository root.

```sh
docker compose up -d --wait
docker compose run --rm cli sh /seed/setup.sh
npm ci
npm run dev
```

- [Frontend](http://127.0.0.1:3000)
- [WordPress admin](http://127.0.0.1:8086/wp-admin/) uses `WP_ADMIN_USER` and `WP_ADMIN_PASSWORD`.
- [Project REST collection](http://127.0.0.1:8086/wp-json/wp/v2/projects?_embed)
- [Homepage REST record](http://127.0.0.1:8086/wp-json/wp/v2/pages?slug=home)

The seed installs ACF Free, imports eight images into Media, adds the Home page, four Projects and four Posts, and assigns the front page. Rerunning the seed skips existing seeded records so editor changes are retained. The named database and WordPress volumes persist across `docker compose down`.

## Edit and verify

Expand **Meta Boxes** below the WordPress editor canvas to view the ACF fields. The panel also opens with Enter when the control has keyboard focus.

- **Pages → Home** controls the hero, studio and contact copy and hero photograph. Keep this page’s slug as `home`.
- **Projects** controls title, excerpt, featured image, body blocks and editorial metadata. The featured switch selects the first two eligible projects for the homepage.
- **Posts** controls journal articles, category, publication date and featured image. The homepage selects the two newest published articles.
- Story body HTML is filtered on the server. Core paragraphs, headings, lists, images and galleries are supported. Add meaningful alternative text in WordPress for informative images.

```sh
npm run lint
npm run typecheck
npm run build
npm audit
npx playwright install chromium
npm run start
```

With the production server running, use `npm run smoke` in a second terminal. The test visits all five templates at desktop, tablet and mobile widths, follows navigation, checks images and metadata, and runs an axe scan at desktop and mobile widths. Set `FORMA_SCREENSHOTS=docs/screenshots` to save browser captures. On PowerShell use `$env:FORMA_SCREENSHOTS = 'docs/screenshots'`.

The [verification workflow](.github/workflows/verify.yml) runs `npm ci`, ESLint, TypeScript and the production build on GitHub Actions. A running CMS is needed to browse the site. Request-time CMS reads let the production build run independently.

For a refresh check, open the production homepage once, change and publish the ACF hero headline in WordPress, then reload after about 60 seconds. The first request after expiry can serve the previous value while it triggers a background refresh. Reload a few seconds later to see the published edit. Restore the original heading after the check. The same REST cache applies to page, project and journal content.

## Environment

| Variable | Purpose |
| --- | --- |
| `WORDPRESS_URL` | WordPress site origin. Use the same host when opening the editor so its media URLs match. |
| `SITE_URL` | Frontend origin used in canonical URLs, Open Graph metadata and the sitemap. |
| `WP_ADMIN_USER`, `WP_ADMIN_PASSWORD`, `WP_ADMIN_EMAIL` | Account created on the first seed. |
| `WP_DB_PASSWORD`, `WP_DB_ROOT_PASSWORD` | MariaDB passwords used when creating the local database. |
| `SMOKE_URL`, `FORMA_SCREENSHOTS` | Optional browser test target and screenshot directory. |

## Scope

Collections fetch up to 100 published items each. The contact link uses the reserved demonstration address `hello@forma.example`, which has no live mailbox. A public deployment would need persistent, publicly reachable WordPress media and frontend origins. The demo has no deployment configuration.

[Asset provenance](docs/asset-credits.md)

The [four gallery compositions](docs/fiverr-gallery/) use the genuine browser captures below. To regenerate them, install the Playwright Chromium browser as shown above and run `node scripts/compose-gallery.mjs`.

| Review screenshots | Desktop | Mobile |
| --- | --- | --- |
| Homepage | [1440 px](docs/screenshots/home-desktop.png) | [390 px](docs/screenshots/home-mobile.png) |
| Projects listing | [1440 px](docs/screenshots/projects-desktop.png) | |
| Project detail | [1440 px](docs/screenshots/project-desktop.png) | [390 px](docs/screenshots/project-mobile.png) |
| Journal listing | [1440 px](docs/screenshots/journal-desktop.png) | |
| Journal article | [1440 px](docs/screenshots/article-desktop.png) | [390 px](docs/screenshots/article-mobile.png) |
| WordPress project editor | [Project ACF fields](docs/screenshots/wordpress-project.png) | |
| WordPress homepage editor | [Homepage ACF fields](docs/screenshots/wordpress-home.png) | |
