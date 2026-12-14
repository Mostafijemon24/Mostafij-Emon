<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Integration;
use App\Models\Media;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\Redirect;
use App\Models\SeoMeta;
use App\Models\Service;
use App\Models\Setting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

/**
 * Loads the content the design prototype kept in site-data.js (exported to
 * database/data/site-data.json). Safe to re-run: existing rows are left alone, so edits made in
 * the dashboard are never overwritten.
 */
class SiteSeeder extends Seeder
{
    public function run(): void
    {
        $json = File::get(database_path('data/site-data.json'));
        // The prototype referenced images as "assets/..."; the app serves them from /images/.
        $d = json_decode(str_replace(['"assets/', '"assets\/'], ['"/images/', '"/images/'], $json), true);

        foreach ($d['SERVICES'] as $i => $s) {
            Service::firstOrCreate(['slug' => $s['slug']], ['title' => $s['t'], 'sort' => $i, 'data' => $s]);
        }
        foreach ($d['PROJECTS'] as $i => $p) {
            Project::firstOrCreate(['slug' => $p['slug']], [
                'title' => $p['n'], 'category' => $p['cat'], 'sort' => $i, 'featured' => $i < 6, 'data' => $p,
            ]);
        }
        foreach ($d['PRODUCTS'] as $i => $p) {
            Product::firstOrCreate(['slug' => $p['slug']], ['title' => $p['name'], 'category' => $p['cat'], 'sort' => $i, 'data' => $p]);
        }
        foreach ($d['ARTICLES'] as $i => $a) {
            Article::firstOrCreate(['slug' => $a['slug']], [
                'title' => $a['t'], 'category' => $a['cat'], 'sort' => $i,
                'published_on' => $a['date'], 'updated_on' => $a['updated'] ?? $a['date'], 'data' => $a,
            ]);
        }

        $pages = [
            ['/', 'Home', 'home', 'Mostafij Emon — WordPress Web Developer, SEO Specialist & Plugin Author', $d['PERSON']['short'], 'ProfilePage'],
            ['/about', 'About', 'about', 'About Mostafij Emon — WordPress Developer, SEO Specialist & Plugin Author', 'Mostafij Emon is a WordPress web developer, SEO specialist and WordPress.org plugin author based in Bangladesh, building websites, plugins and AI tools for businesses worldwide.', 'ProfilePage'],
            ['/services', 'Services', 'services', 'WordPress Web Design, SEO & Plugin Development Services — Mostafij Emon', 'Custom WordPress website design, SEO, Google Business Profile optimization, maintenance, digital marketing, graphic design and WooCommerce services for businesses in the USA and worldwide.', 'Service'],
            ['/work', 'Work', 'work', 'Portfolio — WordPress Websites for Healthcare, Legal & Local Businesses | Mostafij Emon', 'Portfolio of WordPress websites designed and developed by Mostafij Emon for dental practices, medical clinics, law firms, salons and local businesses, built with SEO foundations.', 'CollectionPage'],
            ['/case-studies', 'Case studies', 'case-studies', 'Case Studies — WordPress & SEO Projects in Detail | Mostafij Emon', 'In-depth case studies of WordPress website and SEO projects for dental practices, medical clinics and law firms by Mostafij Emon.', 'CollectionPage'],
            ['/products', 'Products', 'products', 'WordPress Plugins — FusionWrite AI, Mass Meta Creator AI, Nexcode Shield, Nexus Lead Suite | Mostafij Emon', 'Four WordPress plugins by Mostafij Emon, approved on WordPress.org: FusionWrite AI, Mass Meta Creator AI, Nexcode Shield and Nexus Lead Suite.', 'CollectionPage'],
            ['/engineering', 'Engineering', 'engineering', 'Engineering — How I Build WordPress Sites, Plugins & AI Tools | Mostafij Emon', "The engineering approach behind Mostafij Emon's WordPress websites and plugins: architecture, security, performance, technical SEO, accessibility and AI integration.", 'WebPage'],
            ['/insights', 'Insights', 'insights', 'Insights — Web Design, SEO & WordPress Articles | Mostafij Emon', 'Practical articles on web design, SEO, AI search, Google Business Profile and WordPress plugin development by Mostafij Emon.', 'CollectionPage'],
            ['/lab', 'Lab', 'lab', 'Lab — Interactive Motion & Canvas Experiments | Mostafij Emon', 'Creative lab by Mostafij Emon: interactive page-preview, canvas and typography experiments that inform the motion design of his websites.', 'WebPage'],
            ['/contact', 'Contact', 'contact', 'Contact Mostafij Emon — Start a WordPress, SEO or Plugin Project', 'Contact Mostafij Emon for WordPress website design, SEO, Google Business Profile, maintenance or custom plugin development. Replies within two business days.', 'ContactPage'],
            ['/privacy-policy', 'Privacy policy', 'legal', 'Privacy Policy | Mostafij Emon', 'How information sent through mostafijemon.com is collected, used and protected.', 'WebPage'],
            ['/terms', 'Terms', 'legal', 'Terms | Mostafij Emon', 'The terms that apply to using mostafijemon.com and to project work with Mostafij Emon.', 'WebPage'],
        ];
        foreach ($pages as [$route, $title, $template, $seoTitle, $description, $schemaType]) {
            Page::firstOrCreate(['route' => $route], [
                'title' => $title, 'template' => $template, 'status' => 'published', 'published_at' => now(),
                'blocks' => $template === 'legal' ? self::legalBlocks($route) : null,
            ]);
            SeoMeta::firstOrCreate(['route' => $route], [
                'seo_title' => $seoTitle, 'meta_description' => $description, 'schema_type' => $schemaType,
            ]);
        }

        foreach ($d['NAV'] as $i => $n) {
            NavigationItem::firstOrCreate(['key' => $n['key']], [
                'label' => $n['label'], 'href' => rtrim($n['route'], '/') ?: '/', 'sort' => $i,
            ]);
        }

        Redirect::firstOrCreate(['from_path' => '/blog'], ['to_path' => '/insights', 'code' => 301]);
        Redirect::firstOrCreate(['from_path' => '/my-story'], ['to_path' => '/about', 'code' => 301]);
        Redirect::firstOrCreate(['from_path' => '/portfolio'], ['to_path' => '/work', 'code' => 301]);

        $defaults = [
            'site' => [
                'name' => $d['PERSON']['name'], 'role' => $d['PERSON']['role'], 'tagline' => $d['PERSON']['short'],
                'email' => $d['PERSON']['email'], 'phone' => $d['PERSON']['phone'], 'location' => $d['PERSON']['location'],
                'since' => $d['PERSON']['since'], 'whatsapp' => 'https://wa.me/8801754574545',
                'github' => 'https://github.com/Mostafijemon24', 'wordpress_org' => 'https://profiles.wordpress.org/mostafijemon/', 'linkedin' => 'https://www.linkedin.com/in/mostafijemon/',
                'accepting_projects' => true,
            ],
            'seo_defaults' => ['title_suffix' => ' | Mostafij Emon', 'og_image' => '/images/brand/portrait-hero.png', 'twitter_card' => 'summary_large_image'],
            'entity_profile' => [
                'name' => $d['PERSON']['name'], 'job_title' => $d['PERSON']['role'], 'description' => $d['PERSON']['short'],
                'knows_about' => ['WordPress', 'Search engine optimization', 'WordPress plugin development', 'Google Business Profile', 'WooCommerce', 'Technical SEO'],
                'area_served' => ['United States', 'Bangladesh', 'Worldwide'], 'same_as' => [],
            ],
            'ai_crawlers' => ['GPTBot' => true, 'OAI-SearchBot' => true, 'ChatGPT-User' => true, 'ClaudeBot' => true, 'Claude-SearchBot' => true, 'PerplexityBot' => true, 'Google-Extended' => true, 'Applebot-Extended' => true, 'CCBot' => false, 'Bytespider' => false],
            'robots' => ['extra' => '', 'disallow' => ['/admin', '/login']],
        ];
        foreach ($defaults as $key => $value) {
            if (! Setting::query()->whereKey($key)->exists()) {
                Setting::put($key, $value);
            }
        }

        $integrations = [
            ['search_console', 'Google Search Console', 'Verify the site and read indexing and search performance.'],
            ['ga4', 'Google Analytics 4', 'Measurement ID for visitor analytics.'],
            ['bing', 'Bing Webmaster Tools', 'Verify the site with Bing and submit sitemaps.'],
            ['indexnow', 'IndexNow', 'Notify Bing and other engines when pages change.'],
            ['wordpress_org', 'WordPress.org', 'Profile slug used to link the published plugins.'],
            ['github', 'GitHub', 'Username used to link public repositories.'],
        ];
        foreach ($integrations as [$key, $name, $description]) {
            Integration::firstOrCreate(['key' => $key], ['name' => $name, 'description' => $description]);
        }

        // Alt text for images whose subject is known from the content; the rest is left empty
        // on purpose so it gets written by a person (Media shows them as "missing alt").
        $alts = [
            '/images/brand/logo.png' => 'Mostafij Emon logo',
            '/images/brand/portrait-hero.png' => 'Portrait of Mostafij Emon',
            '/images/brand/portrait-about.png' => 'Mostafij Emon at work',
        ];
        foreach ($d['PROJECTS'] as $p) {
            $alts[$p['img']] = $p['n'].' website shown on a laptop'.(! empty($p['concept']) ? ' (concept)' : '');
            $alts[$p['shot']] ??= $p['n'].' website homepage screenshot';
        }
        foreach ($d['SERVICES'] as $sv) {
            $alts[$sv['img']] = $sv['t'].' illustration';
        }
        foreach ($d['ARTICLES'] as $a) {
            $alts[$a['img']] ??= $a['t'];
        }

        // Register every image shipped with the site in the media library.
        foreach (File::allFiles(public_path('images')) as $file) {
            $path = '/images/'.str_replace('\\', '/', $file->getRelativePathname());
            if (Media::where('path', $path)->exists()) {
                continue;
            }
            $size = @getimagesize($file->getPathname()) ?: [null, null];
            Media::create([
                'path' => $path, 'folder' => str_contains($file->getRelativePathname(), '/') ? explode('/', str_replace('\\', '/', $file->getRelativePathname()))[0] : 'other',
                'alt' => $alts[$path] ?? null,
                'title' => str($file->getFilenameWithoutExtension())->replace(['-', '_'], ' ')->title(),
                'width' => $size[0], 'height' => $size[1], 'bytes' => $file->getSize(), 'source' => 'Owner asset',
            ]);
        }
    }

    private static function legalBlocks(string $route): array
    {
        return $route === '/privacy-policy'
            ? [
                ['p', 'Draft — replace with your reviewed policy before launch.'],
                ['h2', 'What is collected'],
                ['p', 'When you send an enquiry through the contact form, the details you enter (name, email, website, project description, budget and timeline) are stored so the enquiry can be answered.'],
                ['h2', 'How it is used'],
                ['p', 'Information sent through the form is used only to reply to your enquiry. It is not sold or shared.'],
                ['h2', 'Contact'],
                ['p', 'To ask for your information to be corrected or deleted, email hello@mostafijemon.com.'],
            ]
            : [
                ['p', 'Draft — replace with your reviewed terms before launch.'],
                ['h2', 'Project work'],
                ['p', 'Every project is covered by a written proposal that sets scope, timeline and payment terms.'],
                ['h2', 'Website content'],
                ['p', 'Content on this website is provided for general information. Project examples are shown with the permission of their owners; concepts are labelled as concepts.'],
            ];
    }
}
