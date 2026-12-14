<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\SeoFilesController;
use App\Models\Activity;
use App\Models\Media;
use App\Models\Page;
use App\Models\Redirect;
use App\Models\SeoMeta;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TechnicalController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Admin/Technical', [
            'sitemap' => SeoFilesController::urls(),
            'robots' => SeoFilesController::robotsText(),
            'robotsSettings' => Setting::get('robots', ['extra' => '', 'disallow' => ['/admin', '/login']]),
            'redirects' => Redirect::orderBy('from_path')->get(),
            'diagnostics' => $this->diagnostics(),
        ]);
    }

    public function updateRobots(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'disallow' => ['array', 'max:50'],
            'disallow.*' => ['string', 'max:200', 'starts_with:/'],
            'extra' => ['nullable', 'string', 'max:4000'],
        ]);
        Setting::put('robots', ['disallow' => array_values($data['disallow'] ?? []), 'extra' => $data['extra'] ?? '']);
        Activity::record('Updated robots.txt', 'Technical');

        return back()->with('success', 'robots.txt saved');
    }

    public function storeRedirect(Request $request): RedirectResponse
    {
        $data = $this->redirectData($request);
        Redirect::create($data);
        Cache::forget('redirects');
        Activity::record('Added redirect '.$data['from_path'].' → '.($data['to_path'] ?: '410'), 'Technical');

        return back()->with('success', 'Redirect added');
    }

    public function updateRedirect(Request $request, Redirect $redirect): RedirectResponse
    {
        $redirect->fill($request->has('from_path') ? $this->redirectData($request, $redirect) : $request->validate(['active' => ['required', 'boolean']]))->save();
        Cache::forget('redirects');
        Activity::record('Updated redirect '.$redirect->from_path, 'Technical');

        return back()->with('success', 'Redirect saved');
    }

    public function destroyRedirect(Redirect $redirect): RedirectResponse
    {
        $redirect->delete();
        Cache::forget('redirects');
        Activity::record('Deleted redirect '.$redirect->from_path, 'Technical');

        return back()->with('success', 'Redirect deleted');
    }

    private function redirectData(Request $request, ?Redirect $existing = null): array
    {
        $norm = fn ($p) => $p === null ? null : (preg_match('#^https?://#', $p) ? $p : '/'.trim($p, '/'));
        $request->merge(['from_path' => $norm($request->input('from_path')), 'to_path' => $norm($request->input('to_path') ?: null)]);
        $data = $request->validate([
            'from_path' => ['required', 'string', 'max:255', 'starts_with:/', Rule::unique('redirects', 'from_path')->ignore($existing?->id)],
            'to_path' => ['nullable', 'required_unless:code,410', 'string', 'max:255', 'different:from_path'],
            'code' => ['required', Rule::in([301, 302, 410])],
        ], ['from_path.unique' => 'A redirect from this path already exists.', 'to_path.different' => 'A redirect cannot point to itself.']);
        abort_if(str_starts_with($data['from_path'], '/admin'), 422, 'Dashboard paths cannot be redirected.');

        return $data + ['active' => true];
    }

    /** Honest configuration checks — each one is computed from the real data. */
    private function diagnostics(): array
    {
        $pages = Page::all();
        $seo = SeoMeta::all()->keyBy('route');
        $published = $pages->where('status', 'published');
        $missingTitle = $published->filter(fn ($p) => empty($seo[$p->route]?->seo_title))->pluck('title');
        $missingDesc = $published->filter(fn ($p) => empty($seo[$p->route]?->meta_description))->pluck('title');
        $noindex = $published->filter(fn ($p) => ($seo[$p->route]?->robots_index ?? true) === false)->pluck('title');
        $titles = $published->map(fn ($p) => $seo[$p->route]?->seo_title)->filter();
        $dupTitles = $titles->duplicates()->unique()->values();
        $chains = Redirect::where('active', true)->get()->filter(fn ($r) => $r->to_path && Redirect::where('active', true)->where('from_path', $r->to_path)->exists())->pluck('from_path');
        $missingAlt = Media::where(fn ($q) => $q->whereNull('alt')->orWhere('alt', ''))->count();
        $https = str_starts_with(config('app.url'), 'https://');
        $crawlers = Setting::get('ai_crawlers', []);

        $row = fn (string $level, string $label, string $detail) => compact('level', 'label', 'detail');

        return [
            $https ? $row('ok', 'Site URL uses HTTPS', config('app.url')) : $row('warn', 'Site URL is not HTTPS', 'Set APP_URL to the https:// address before launch: '.config('app.url')),
            config('app.debug') ? $row('error', 'Debug mode is on', 'Set APP_DEBUG=false in production.') : $row('ok', 'Debug mode is off', ''),
            $missingTitle->isEmpty() ? $row('ok', 'Every published page has an SEO title', '') : $row('warn', $missingTitle->count().' page(s) without an SEO title', $missingTitle->join(', ')),
            $missingDesc->isEmpty() ? $row('ok', 'Every published page has a meta description', '') : $row('warn', $missingDesc->count().' page(s) without a meta description', $missingDesc->join(', ')),
            $dupTitles->isEmpty() ? $row('ok', 'No duplicate SEO titles', '') : $row('warn', 'Duplicate SEO titles', $dupTitles->join(', ')),
            $noindex->isEmpty() ? $row('ok', 'No published page is set to noindex', '') : $row('warn', 'Published but noindex', $noindex->join(', ')),
            $chains->isEmpty() ? $row('ok', 'No redirect chains', '') : $row('warn', 'Redirect chains found', 'These redirect to another redirect: '.$chains->join(', ')),
            $missingAlt === 0 ? $row('ok', 'Every image has alt text', '') : $row('warn', $missingAlt.' image(s) without alt text', 'Add them in Media.'),
            in_array(true, $crawlers, true) ? $row('ok', 'AI search crawlers are allowed', '') : $row('warn', 'All AI crawlers are blocked', 'AI search tools cannot read the site.'),
            $row('ok', 'Sitemap, robots.txt and llms.txt are generated automatically', '/sitemap.xml · /robots.txt · /llms.txt'),
        ];
    }
}
