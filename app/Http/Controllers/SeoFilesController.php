<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\SeoMeta;
use App\Models\Service;
use App\Models\Setting;
use Illuminate\Http\Response;

/** sitemap.xml, robots.txt and llms.txt, generated from the dashboard's content and settings. */
class SeoFilesController extends Controller
{
    /** @return array<int,array{loc:string,lastmod:?string}> published + indexable URLs only */
    public static function urls(): array
    {
        $origin = rtrim(config('app.url'), '/');
        $noindex = SeoMeta::where('robots_index', false)->pluck('route')->all();
        $urls = [];
        $add = function (string $route, $updated) use (&$urls, $origin, $noindex) {
            if (! in_array($route, $noindex, true)) {
                $urls[] = ['loc' => $origin.($route === '/' ? '/' : $route), 'lastmod' => $updated ? substr((string) $updated, 0, 10) : null];
            }
        };

        $pages = Page::where('status', 'published')->orderBy('id')->get();
        foreach ($pages as $page) {
            $add($page->route, $page->updated_at?->toDateString());
        }
        $live = fn (string $route) => $pages->contains('route', $route);
        if ($live('/services')) {
            Service::published()->ordered()->get()->each(fn ($s) => $add('/services/'.$s->slug, $s->updated_at?->toDateString()));
        }
        if ($live('/work')) {
            Project::published()->ordered()->get()->each(fn ($p) => $add('/work/'.$p->slug, $p->updated_at?->toDateString()));
        }
        if ($live('/products')) {
            Product::published()->ordered()->get()->each(fn ($p) => $add('/products/'.$p->slug, $p->updated_at?->toDateString()));
        }
        if ($live('/insights')) {
            Article::published()->orderByDesc('published_on')->get()->each(fn ($a) => $add('/insights/'.$a->slug, $a->updated_on ?: $a->published_on));
        }

        return $urls;
    }

    public function sitemap(): Response
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach (self::urls() as $url) {
            $xml .= '  <url><loc>'.e($url['loc']).'</loc>'.($url['lastmod'] ? '<lastmod>'.$url['lastmod'].'</lastmod>' : '').'</url>'."\n";
        }

        return response($xml.'</urlset>'."\n", 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public static function robotsText(): string
    {
        $robots = Setting::get('robots', []);
        $lines = ['User-agent: *'];
        foreach ($robots['disallow'] ?? ['/admin', '/login'] as $path) {
            $lines[] = 'Disallow: '.$path;
        }
        $lines[] = 'Allow: /';
        foreach (Setting::get('ai_crawlers', []) as $bot => $allowed) {
            $lines[] = '';
            $lines[] = 'User-agent: '.$bot;
            $lines[] = $allowed ? 'Allow: /' : 'Disallow: /';
        }
        if (trim($robots['extra'] ?? '') !== '') {
            $lines[] = '';
            $lines[] = trim($robots['extra']);
        }
        $lines[] = '';
        $lines[] = 'Sitemap: '.rtrim(config('app.url'), '/').'/sitemap.xml';

        return implode("\n", $lines)."\n";
    }

    public function robots(): Response
    {
        return response(self::robotsText(), 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    public static function llmsText(): string
    {
        $origin = rtrim(config('app.url'), '/');
        $site = Setting::get('site', []);
        $entity = Setting::get('entity_profile', []);
        $out = ['# '.($entity['name'] ?? $site['name'] ?? config('app.name')), '', '> '.($entity['description'] ?? $site['tagline'] ?? ''), ''];
        if (! empty($entity['knows_about'])) {
            $out[] = 'Expertise: '.implode(', ', $entity['knows_about']).'.';
        }
        if (! empty($entity['area_served'])) {
            $out[] = 'Works with clients in: '.implode(', ', $entity['area_served']).'.';
        }
        $out[] = 'Contact: '.($site['email'] ?? '').' · '.$origin.'/contact';
        $section = function (string $title, iterable $rows) use (&$out) {
            $rows = collect($rows);
            if ($rows->isEmpty()) {
                return;
            }
            $out[] = '';
            $out[] = '## '.$title;
            foreach ($rows as [$label, $url, $note]) {
                $out[] = '- ['.$label.']('.$url.')'.($note ? ': '.$note : '');
            }
        };
        $seo = SeoMeta::pluck('meta_description', 'route');
        $section('Pages', Page::where('status', 'published')->orderBy('id')->get()->map(fn ($p) => [$p->title, $origin.($p->route === '/' ? '/' : $p->route), $seo[$p->route] ?? null]));
        $section('Services', Service::published()->ordered()->get()->map(fn ($s) => [$s->title, $origin.'/services/'.$s->slug, $s->data['short'] ?? null]));
        $section('WordPress plugins', Product::published()->ordered()->get()->map(fn ($p) => [$p->title, $origin.'/products/'.$p->slug, $p->data['tag'] ?? null]));
        $section('Projects', Project::published()->ordered()->get()->map(fn ($p) => [$p->title, $origin.'/work/'.$p->slug, trim(($p->data['ind'] ?? '').(empty($p->data['concept']) ? '' : ' (concept)'))]));
        $section('Articles', Article::published()->orderByDesc('published_on')->get()->map(fn ($a) => [$a->title, $origin.'/insights/'.$a->slug, $a->data['ex'] ?? null]));

        return implode("\n", $out)."\n";
    }

    public function llms(): Response
    {
        return response(self::llmsText(), 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }
}
