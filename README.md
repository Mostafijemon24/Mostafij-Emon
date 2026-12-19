<p align="center">
  <img src=".github/assets/banner.jpg" alt="Mostafij Emon — portfolio website and Studio dashboard" width="100%">
</p>

<h1 align="center">mostafijemon.com</h1>

<p align="center">
  <b>The portfolio website of Mostafij Emon and its Studio dashboard — one Laravel 11 application, server-rendered and SEO-first.</b>
</p>

<p align="center">
  <a href="https://mostafijemon.com"><img src="https://img.shields.io/badge/live-mostafijemon.com-0D9488?logo=googlechrome&logoColor=white" alt="Live site"></a>
  <img src="https://img.shields.io/badge/Laravel-11-FF2D20?logo=laravel&logoColor=white" alt="Laravel 11">
  <img src="https://img.shields.io/badge/PHP-8.3-777BB4?logo=php&logoColor=white" alt="PHP 8.3">
  <img src="https://img.shields.io/badge/Inertia-React%2018%20%2B%20TS-9553E9?logo=react&logoColor=white" alt="Inertia with React 18 and TypeScript">
  <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/tests-71%20passing%20(Pest)-brightgreen" alt="71 Pest tests passing">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-proprietary-red" alt="Proprietary licence"></a>
</p>

<p align="center">
  <a href="#whats-inside">What's inside</a> ·
  <a href="#run-it-locally">Run locally</a> ·
  <a href="#production">Production</a> ·
  <a href="#seo-outputs">SEO</a> ·
  <a href="#tests">Tests</a>
</p>

<p align="center">
  <img src=".github/assets/screenshot-home.jpg" alt="The home page of mostafijemon.com on desktop" width="72%">
  &nbsp;
  <img src=".github/assets/screenshot-mobile.png" alt="The home page on a phone" width="22%">
</p>

## What's inside

**Public website** — Home, About, Services, Work (with a page per project), Case studies, Products (a page per plugin), Engineering, Insights (a page per article), Lab, Contact, Privacy policy and Terms. Every page is server-side rendered with Inertia SSR, so search engines and AI crawlers get real HTML.

**Studio dashboard** at `/admin`, available only after signing in at `/login`:

| Module | What it does |
| --- | --- |
| Overview · Inquiries | Contact-form enquiries, stored in the database and emailed to the owner |
| Pages · Content library · Media | Edit every page, project, product and article |
| SEO · AI search · Schema · Technical SEO | Meta tags, `llms.txt`, JSON-LD nodes, redirects and indexing |
| Navigation · Settings · Integrations | Menus, site settings and third-party connections |
| Security & audit | Users, roles and an audit trail |

Visitors never see dashboard links. A signed-in user browsing the site sees a thin admin bar (Studio · Log out), like WordPress. There is no public registration.

**Stack:** Laravel 11 · PHP 8.3 · Inertia + React 18 + TypeScript · Tailwind CSS · Vite · Pest. The visual source of truth is the design prototype in `design-reference/`.

## Run it locally

Requirements: PHP 8.3 (pdo_sqlite or pdo_pgsql), Composer, Node 20+.

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
# Owner account (created by the seeder) and where enquiries are emailed:
#   ADMIN_EMAIL=you@example.com
#   ADMIN_PASSWORD=a-long-password
#   OWNER_EMAIL=hello@mostafijemon.com
touch database/database.sqlite        # or set DB_CONNECTION=pgsql + credentials
php artisan migrate --seed
npm run build
php artisan serve                     # http://127.0.0.1:8000
# optional, for server-side rendering:
php artisan inertia:start-ssr
```

During development use `npm run dev` instead of `npm run build`.

Sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Production

- Set `APP_ENV=production`, `APP_DEBUG=false`, and `APP_URL=https://your-domain` (used for
  canonical URLs, the sitemap and JSON-LD).
- Use PostgreSQL or MySQL (`DB_CONNECTION=pgsql|mysql`), then `php artisan migrate --seed --force`.
- Configure real mail (`MAIL_MAILER=smtp`, …) so enquiries reach `OWNER_EMAIL`. Enquiries are
  always stored in the database too, and appear in Studio → Inquiries.
- `npm run build` (builds the client and the SSR bundle), then keep
  `php artisan inertia:start-ssr` running under a process manager (Supervisor/systemd).
- `php artisan config:cache route:cache view:cache`.
- The web server's document root is `public/`.

## Where things live

| What | Where |
| --- | --- |
| Public pages (React) | `resources/js/Pages/*.tsx`, sections in `resources/js/Components/<Page>/` |
| Shared header / footer / layout | `resources/js/Components/Site/`, `resources/js/Layouts/SiteLayout.tsx` |
| Dashboard pages | `resources/js/Pages/Admin/*.tsx`, shell `resources/js/Layouts/AdminLayout.tsx` |
| Public controllers | `app/Http/Controllers/SiteController.php`, `ContactController.php`, `SeoFilesController.php` |
| Dashboard controllers | `app/Http/Controllers/Admin/` · routes in `routes/admin/` |
| SEO / JSON-LD builder | `app/Support/Seo.php` |
| Seed content (from the design's `site-data.js`) | `database/data/site-data.json`, `database/seeders/SiteSeeder.php` |
| Images and icons | `public/images/` (owner assets), `public/icons/` (Lucide 0.460) |
| Design tokens | `tailwind.config.js` (white page, navy #0D152C, #F4F5F8 panels, teal, Syne + Lexend) |

The seeder only adds missing rows, so it is safe to re-run; it never overwrites edits made in
Studio.

## Roles

- **owner** — everything, including users & roles, integrations and backups.
- **editor** — edit content, pages, SEO, media, navigation and settings.
- **viewer** — read-only access to the dashboard.

## SEO outputs

- One `<h1>` per page, breadcrumbs, canonical, Open Graph / Twitter tags.
- JSON-LD `@graph` on every page: Person + WebSite + the page's own type, BreadcrumbList,
  FAQPage where FAQs are shown, Article / SoftwareApplication / Service / CreativeWork on detail
  pages. Extra nodes can be added per page in Studio → Schema.
- `/sitemap.xml` (published and indexable only), `/robots.txt` and `/llms.txt` are generated from
  Studio's content and settings (AI search and Technical SEO modules).
- Redirects (301/302/410) are managed in Studio → Technical SEO and applied before routing.

## Tests

```bash
php artisan test     # 71 tests, 769 assertions
```

Covers the contact form, every public page and its SEO graph, drafts, redirects, sitemap,
robots/llms, guest/role access to every dashboard module, and the dashboard's write operations.

## License

Copyright © 2026 Md Mostafijur Rahman. All rights reserved. The code is published as a portfolio sample; the content, photos and brand assets may not be reused. See [LICENSE](LICENSE).

---

<div align="center">

### Author

**Md Mostafijur Rahman (Mostafij Emon)**<br>
Lead Website Designer &amp; full-stack developer · Dhaka, Bangladesh

[![Portfolio](https://img.shields.io/badge/Portfolio-mostafijemon.com-0D152C?style=flat-square)](https://mostafijemon.com)
[![GitHub](https://img.shields.io/badge/GitHub-Mostafijemon24-181717?style=flat-square&logo=github)](https://github.com/Mostafijemon24)
[![Email](https://img.shields.io/badge/Email-hello%40mostafijemon.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:hello@mostafijemon.com)

If this project is useful to you, please give it a ⭐. It helps other people find it.

</div>
