<?php

namespace App\Support;

use App\Models\SeoMeta;
use App\Models\Setting;

/**
 * Builds the `seo` prop every public page receives: title, description, canonical, robots,
 * Open Graph values and the JSON-LD @graph (Person + WebSite on every page, plus the page's own
 * node, breadcrumbs and any extra nodes the page or the dashboard supplies).
 */
class Seo
{
    /**
     * @param  array{title?:string,description?:string,type?:string,image?:string,breadcrumbs?:array<int,array{0:string,1:string}>,nodes?:array<int,array>}  $defaults
     */
    public static function for(string $route, array $defaults = []): array
    {
        $meta = SeoMeta::where('route', $route)->first();
        $site = Setting::get('site', []);
        $seoDefaults = Setting::get('seo_defaults', []);
        $entity = Setting::get('entity_profile', []);

        $origin = rtrim(config('app.url'), '/');
        $url = $origin.($route === '/' ? '/' : $route);
        $title = $meta?->seo_title ?: ($defaults['title'] ?? ($site['name'] ?? config('app.name')));
        // Site-wide suffix from Settings, unless the title already names the site.
        $suffix = $seoDefaults['title_suffix'] ?? '';
        $siteName = $site['name'] ?? '';
        if ($suffix !== '' && ($siteName === '' || ! str_contains($title, $siteName))) {
            $title .= $suffix;
        }
        $description = $meta?->meta_description ?: ($defaults['description'] ?? ($site['tagline'] ?? ''));
        $canonical = $meta?->canonical ?: $url;
        $image = $meta?->og_image ?: ($defaults['image'] ?? ($seoDefaults['og_image'] ?? null));
        $image = $image && str_starts_with($image, '/') ? $origin.$image : $image;
        $type = $meta?->schema_type ?: ($defaults['type'] ?? 'WebPage');

        $person = array_filter([
            '@type' => 'Person',
            '@id' => $origin.'/#person',
            'name' => $entity['name'] ?? ($site['name'] ?? null),
            'jobTitle' => $entity['job_title'] ?? ($site['role'] ?? null),
            'description' => $entity['description'] ?? null,
            'url' => $origin.'/',
            'email' => isset($site['email']) ? 'mailto:'.$site['email'] : null,
            'telephone' => isset($site['phone']) ? preg_replace('/\s+/', '', $site['phone']) : null,
            'image' => $origin.'/images/brand/portrait-about.png',
            'knowsAbout' => $entity['knows_about'] ?? null,
            'sameAs' => array_values(array_filter($entity['same_as'] ?? [])) ?: null,
        ]);

        $graph = [
            $person,
            ['@type' => 'WebSite', '@id' => $origin.'/#website', 'name' => $site['name'] ?? config('app.name'), 'url' => $origin.'/', 'publisher' => ['@id' => $origin.'/#person']],
            array_filter([
                '@type' => $type,
                '@id' => $url.'#webpage',
                'url' => $url,
                'name' => $title,
                'description' => $description,
                'isPartOf' => ['@id' => $origin.'/#website'],
                'about' => in_array($type, ['ProfilePage', 'ContactPage'], true) ? ['@id' => $origin.'/#person'] : null,
                'mainEntity' => in_array($type, ['ProfilePage', 'ContactPage'], true) ? ['@id' => $origin.'/#person'] : null,
            ]),
        ];

        if (! empty($defaults['breadcrumbs'])) {
            $graph[] = [
                '@type' => 'BreadcrumbList',
                'itemListElement' => collect($defaults['breadcrumbs'])->values()->map(fn ($crumb, $i) => [
                    '@type' => 'ListItem', 'position' => $i + 1, 'name' => $crumb[0],
                    'item' => $origin.($crumb[1] === '/' ? '/' : $crumb[1]),
                ])->all(),
            ];
        }
        foreach ($defaults['nodes'] ?? [] as $node) {
            $graph[] = $node;
        }
        if ($meta?->schema_json && is_array($extra = json_decode($meta->schema_json, true))) {
            foreach (array_is_list($extra) ? $extra : [$extra] as $node) {
                $graph[] = $node;
            }
        }

        return [
            'title' => $title,
            'description' => $description,
            'canonical' => $canonical,
            'robots' => (($meta?->robots_index ?? true) ? 'index' : 'noindex').', '.(($meta?->robots_follow ?? true) ? 'follow' : 'nofollow'),
            'ogTitle' => $meta?->og_title ?: $title,
            'ogImage' => $image,
            'ogType' => ($defaults['type'] ?? '') === 'Article' ? 'article' : 'website',
            'twitterCard' => $seoDefaults['twitter_card'] ?? 'summary_large_image',
            'origin' => $origin,
            'schema' => ['@context' => 'https://schema.org', '@graph' => $graph],
        ];
    }

    /** FAQPage node from [question, answer] pairs. */
    public static function faq(array $pairs): array
    {
        return [
            '@type' => 'FAQPage',
            'mainEntity' => array_map(fn ($qa) => [
                '@type' => 'Question', 'name' => $qa[0],
                'acceptedAnswer' => ['@type' => 'Answer', 'text' => $qa[1]],
            ], $pairs),
        ];
    }
}
