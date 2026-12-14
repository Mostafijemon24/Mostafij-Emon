<?php

namespace App\Support;

use App\Models\Page;
use App\Models\SeoMeta;

/** Page rows joined with their SEO settings, in the shape the dashboard modules share. */
class AdminPages
{
    public static function rows(): array
    {
        $seo = SeoMeta::all()->keyBy('route');
        $origin = rtrim(config('app.url'), '/');

        return Page::orderBy('id')->get()->map(function (Page $p) use ($seo, $origin) {
            $m = $seo[$p->route] ?? null;

            return [
                'id' => $p->id,
                'title' => $p->title,
                'h1' => $p->h1,
                'route' => $p->route,
                'slug' => trim($p->route, '/') ?: 'home',
                'template' => $p->template,
                'status' => $p->status,
                'blocks' => $p->blocks ?? [],
                'editable_body' => in_array($p->template, ['legal', 'custom'], true),
                'updated_at' => $p->updated_at?->toIso8601String(),
                'url' => $origin.($p->route === '/' ? '/' : $p->route),
                'seo_title' => $m?->seo_title ?? '',
                'meta_description' => $m?->meta_description ?? '',
                'focus_keyphrase' => $m?->focus_keyphrase ?? '',
                'canonical' => $m?->canonical ?: $origin.($p->route === '/' ? '/' : $p->route),
                'robots_index' => $m?->robots_index ?? true,
                'robots_follow' => $m?->robots_follow ?? true,
                'og_title' => $m?->og_title ?? '',
                'og_image' => $m?->og_image ?? '',
                'schema_type' => $m?->schema_type ?? 'WebPage',
                'schema_json' => $m?->schema_json ?? '',
            ];
        })->all();
    }
}
