# Mostafij Emon — website + Studio dashboard

One Laravel 11 application:

- **Public website** — Home, About, Services, Work (+ one page per project), Case studies,
  Products (+ one page per plugin), Engineering, Insights (+ one page per article), Lab, Contact,
  Privacy policy, Terms. Server-side rendered (Inertia SSR) so every page is crawlable HTML.
- **Studio dashboard** at `/admin` — only after logging in at `/login`. Modules: Overview,
  Inquiries, Pages, Content library, Media, SEO, AI search, Schema, Technical SEO, Navigation,
  Settings, Integrations, Security & audit.

Visitors never see dashboard links. A logged-in user browsing the site sees a thin admin bar
(Studio · Log out), like WordPress. There is no public registration.

Stack: Laravel 11 · PHP 8.3 · Inertia + React 18 + TypeScript · Tailwind CSS · Vite · Pest.
The visual source of truth is the design prototype in `design-reference/`.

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
php artisan test
```

Covers the contact form, every public page and its SEO graph, drafts, redirects, sitemap,
robots/llms, guest/role access to every dashboard module, and the dashboard's write operations.
