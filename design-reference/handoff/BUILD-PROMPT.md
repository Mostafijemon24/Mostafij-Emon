# Build prompt — Mostafij Emon portfolio + Studio dashboard

Paste everything below the line into Claude Code (or any coding agent) from an empty folder.
Copy the design prototype folder (all `.dc.html`, `site-data.js`, `site-fx.js`, `assets/`, `CLAUDE.md`) into `./design-reference/` first.

---

## Role & goal
You are a senior full-stack engineer. Build ONE production web application for Mostafij Emon (WordPress developer, SEO specialist, WordPress.org plugin author):

1. **Public website** — what every visitor sees.
2. **Studio dashboard** — the admin CMS + SEO panel, only after login.

It must behave like a normal WordPress or Laravel site:
- Visitors (not logged in) see only the public website. No dashboard links, no "Public site / Dashboard" switcher, no admin UI anywhere.
- `/login` is the only entry point. After successful login the user is redirected to `/admin`.
- Every `/admin/*` route is protected by auth + role middleware. A guest hitting `/admin` is redirected to `/login`.
- A logged-in admin browsing the public site sees a thin admin bar at the top (like WordPress): "Studio · Edit this page · Log out". Guests never see it.
- `/logout` (POST, CSRF) ends the session and returns to the home page.

The design prototype in `./design-reference/` is the visual source of truth. Match layout, spacing, typography, colors, images, icons and motion exactly. Do not redesign. The floating "Public site / Dashboard" pill in the prototype is a prototype-only control — do NOT build it.

## Stack (single Laravel app)
- Laravel 11, PHP 8.3, PostgreSQL (MySQL acceptable)
- Inertia.js + React 18 + TypeScript, Vite
- Tailwind CSS (map the design tokens below into `tailwind.config`)
- Laravel Breeze (React/Inertia) for auth, then harden it
- Spatie Laravel Permission (roles: owner, editor, viewer)
- Spatie Laravel Sitemap, Intervention Image (WebP/AVIF), Laravel Scout (database driver) for site search
- Server-side rendering: Inertia SSR enabled so every public page is crawlable HTML
- Motion: CSS + IntersectionObserver (port `site-fx.js`), lucide-react icons

## Setup commands
```bash
composer create-project laravel/laravel mostafij-emon
cd mostafij-emon
composer require laravel/breeze --dev
php artisan breeze:install react --typescript --ssr
composer require inertiajs/inertia-laravel spatie/laravel-permission spatie/laravel-sitemap intervention/image laravel/scout
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
npm install lucide-react
cp .env.example .env && php artisan key:generate
# set DB_CONNECTION=pgsql + credentials in .env
php artisan migrate --seed
npm run dev        # and in another terminal: php artisan serve
```
Disable public registration: remove the `/register` routes; the owner account is created by a seeder from `.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`).

## Routes
Public (guest + auth):
```
/                         Home
/about/                   About
/services/                Services (anchors #website-design, #seo, …)
/work/                    Work directory
/work/{slug}/             Project detail (with "Visit live site" button when url exists)
/case-studies/            Case studies
/products/                Plugins directory
/products/{slug}/         Plugin detail
/engineering/             Engineering
/insights/                Articles
/insights/{slug}/         Article
/lab/                     Lab
/contact/                 Contact (3-step form → stores Inquiry, emails owner)
/privacy-policy/  /terms/
/sitemap.xml  /robots.txt  /llms.txt   (generated from dashboard settings)
/login  (POST /logout)
```
Admin (middleware: `auth`, `verified`, `role:owner|editor|viewer`, prefix `/admin`, `noindex` header):
```
/admin                    Overview
/admin/pages              Pages (CRUD, status, template, revisions)
/admin/content/{type}     Articles | Projects | Products (CRUD, featured, status)
/admin/media              Media library (upload, alt/title/caption, missing-alt filter)
/admin/seo                Per-page SEO (title, meta, keyphrase, canonical, index/follow, live score)
/admin/ai-search          Entity profile, AI crawler toggles, llms.txt preview
/admin/schema             JSON-LD per page with validation
/admin/technical          Sitemap, robots.txt, redirects (301/302/410), diagnostics
/admin/navigation         Menu order + visibility
/admin/inquiries          Contact form submissions (read/unread, status)
/admin/settings           Site identity, contact, defaults
/admin/integrations       Search Console, GA4, Bing, IndexNow, WordPress.org, GitHub
/admin/audit              Activity log, backups, users & roles (owner only)
```
Redirect middleware reads the `redirects` table on every public request before routing.

## Data model (migrate from `design-reference/site-data.js` and seed it)
- `users` (+ roles), `pages` (title, slug, route, template, status, h1, blocks JSON, published_at)
- `seo_meta` (morph: seo_title, meta_description, focus_keyphrase, canonical, robots_index, robots_follow, og_title, og_image_id, schema_type, breadcrumb)
- `projects` (slug, name, industry, category, location, live_url, summary, challenge, approach, stack JSON, featured, status, is_concept)
- `products` (slug, name, tagline, description, long JSON, features JSON, install_steps JSON, wporg_slug, category, status)
- `articles` (slug, title, excerpt, category, blocks JSON, author_id, published_at, updated_at)
- `services` (slug, title, short, body JSON, problems JSON, deliverables JSON, tools JSON, image_id)
- `media` (path, type, alt, title, caption, width, height, source, license)
- `inquiries` (service, budget, timeline, name, email, website, message, read_at, status)
- `redirects`, `navigation_items`, `settings` (key/value), `entity_profile`, `ai_crawlers`, `integrations` (encrypted credentials), `activity_log`, `revisions` (morph)

## Design tokens (from CLAUDE.md — final, do not change)
- Background cream `#F6F2EA`, sand `#EEE8DC`, white cards `#FFFFFF`
- Text navy `#141B3C`, body `#3A3F55`, muted `#5E6275`
- Accent teal `#17896A`, mint `#3CC29A`, support yellow `#F2C94C`
- Headings Syne 600, body Lexend 300–500. No italics, no heavy weights.
- Cards radius 8px, soft shadow `0 10px 30px -12px rgba(20,27,60,.14)`
- Never use dark page backgrounds.

## SEO / AI-search requirements (public pages)
- One H1 per page, logical H2/H3, breadcrumbs with BreadcrumbList schema
- `<title>`, meta description, canonical, Open Graph + Twitter tags from `seo_meta`
- JSON-LD @graph: Person + WebSite on every page, plus page type (ProfilePage, Service, CollectionPage, SoftwareApplication, Article, ContactPage)
- Articles: author, datePublished, dateModified, FAQ blocks → FAQPage
- Images: WebP/AVIF, explicit width/height, lazy below the fold, alt from media library
- `robots.txt` and `llms.txt` generated from AI Search + Technical settings
- Lighthouse mobile ≥ 90 for performance, accessibility, SEO
- `prefers-reduced-motion` disables all animations

## Security
- CSRF on all forms, rate-limit `/login` (5/min) and `/contact` (3/min), honeypot field on contact form
- Integration credentials encrypted (`encrypted` cast), never sent to the browser
- Policies per model; viewers are read-only; only owner manages users, integrations, backups
- `/admin` responses send `X-Robots-Tag: noindex, nofollow`
- Activity log records every create/update/delete/login

## Content & image rules
Follow `design-reference/CLAUDE.md` and `assets/MANIFEST.md`: real screenshots and owner images first, no fabricated stats, testimonials or product screenshots, concepts labelled "Concept". Copy `assets/` into `public/images/` keeping folder names.

## Build order
1. Scaffold + auth + roles + admin layout shell (sidebar from Admin.dc.html)
2. Migrations, models, seeders from `site-data.js`
3. Shared public layout: SiteHeader, SiteFooter, admin bar for logged-in users
4. Public pages one by one, matching the prototype
5. Dashboard modules in the order listed above
6. SEO outputs (meta, JSON-LD, sitemap, robots, llms.txt), redirects middleware
7. Tests, then performance pass

## Acceptance tests (write as Pest feature tests)
- Guest GET `/admin` → 302 to `/login`
- Guest GET `/` → 200, response HTML contains no "Studio", "Dashboard" or `/admin` link
- Logged-in owner GET `/` → admin bar visible; GET `/admin` → 200
- Viewer cannot POST/PUT/DELETE any admin resource (403)
- `/register` → 404
- Draft page → 404 for guests, previewable for logged-in editors
- Redirect `/blog/` → 301 `/insights/`
- `/sitemap.xml` lists only published + indexable pages
- Every public page renders exactly one `<h1>` and valid JSON-LD
