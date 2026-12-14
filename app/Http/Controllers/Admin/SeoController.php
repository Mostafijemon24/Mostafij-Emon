<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Page;
use App\Models\SeoMeta;
use App\Support\AdminPages;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** SEO and Schema modules: per-page meta, robots and structured data. */
class SeoController extends Controller
{
    public const SCHEMA_TYPES = ['WebPage', 'ProfilePage', 'CollectionPage', 'Service', 'SoftwareApplication', 'Article', 'ContactPage'];

    public function index(): Response
    {
        return Inertia::render('Admin/Seo', ['pages' => AdminPages::rows(), 'schemaTypes' => self::SCHEMA_TYPES]);
    }

    public function schema(): Response
    {
        // Same breadcrumbs the public pages add, so the preview matches what is served.
        $graphs = Page::orderBy('id')->get()->mapWithKeys(fn (Page $p) => [$p->id => Seo::for($p->route, [
            'breadcrumbs' => $p->route === '/' ? [] : [['Home', '/'], [$p->title, $p->route]],
        ])['schema']]);

        return Inertia::render('Admin/Schema', ['pages' => AdminPages::rows(), 'graphs' => $graphs, 'schemaTypes' => self::SCHEMA_TYPES]);
    }

    public function update(Request $request, Page $page): RedirectResponse
    {
        $data = $request->validate([
            'seo_title' => ['nullable', 'string', 'max:200'],
            'meta_description' => ['nullable', 'string', 'max:400'],
            'focus_keyphrase' => ['nullable', 'string', 'max:120'],
            'canonical' => ['nullable', 'url', 'max:255'],
            'robots_index' => ['sometimes', 'boolean'],
            'robots_follow' => ['sometimes', 'boolean'],
            'og_title' => ['nullable', 'string', 'max:200'],
            'og_image' => ['nullable', 'string', 'max:255'],
            'schema_type' => ['sometimes', Rule::in(self::SCHEMA_TYPES)],
            'schema_json' => ['nullable', 'string', 'max:20000', function ($attr, $value, $fail) {
                if ($value !== null && trim($value) !== '' && ! is_array(json_decode($value, true))) {
                    $fail('Extra JSON-LD must be valid JSON (an object or an array of objects).');
                }
            }],
        ]);
        SeoMeta::updateOrCreate(['route' => $page->route], $data);
        Activity::record('Updated SEO for “'.$page->title.'”', 'SEO');

        return back()->with('success', 'SEO saved');
    }
}
