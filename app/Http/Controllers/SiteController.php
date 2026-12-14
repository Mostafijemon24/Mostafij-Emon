<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\Service;
use App\Support\Seo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Public pages. Each one 404s for guests while its Page row is a draft; editors can preview. */
class SiteController extends Controller
{
    public function home(Request $request): Response
    {
        $this->guard($request, '/');

        return Inertia::render('Home', [
            'services' => $this->allServices(),
            'projects' => $this->allProjects(),
            'products' => $this->allProducts(),
            'articles' => $this->allArticles(),
            'seo' => Seo::for('/', ['type' => 'ProfilePage']),
        ]);
    }

    public function about(Request $request): Response
    {
        $this->guard($request, '/about');

        return Inertia::render('About', [
            'services' => $this->allServices(),
            'products' => $this->allProducts(),
            'projects' => $this->allProjects(),
            'seo' => Seo::for('/about', ['type' => 'ProfilePage', 'breadcrumbs' => [['Home', '/'], ['About', '/about']]]),
        ]);
    }

    public function services(Request $request): Response
    {
        $this->guard($request, '/services');
        $services = $this->allServices();
        $origin = rtrim(config('app.url'), '/');

        return Inertia::render('Services', [
            'services' => $services,
            'projects' => $this->allProjects(),
            'seo' => Seo::for('/services', [
                'type' => 'CollectionPage',
                'breadcrumbs' => [['Home', '/'], ['Services', '/services']],
                'nodes' => array_map(fn ($s) => [
                    '@type' => 'Service', '@id' => $origin.'/services/'.$s['slug'], 'name' => $s['t'],
                    'description' => $s['short'], 'provider' => ['@id' => $origin.'/#person'],
                    'url' => $origin.'/services/'.$s['slug'],
                ], $services),
            ]),
        ]);
    }

    public function service(Request $request, string $slug): Response
    {
        $this->guard($request, '/services');
        $model = $this->visible(Service::query(), $request)->where('slug', $slug)->firstOrFail();
        $s = $model->toPublic();
        $origin = rtrim(config('app.url'), '/');

        return Inertia::render('Service', [
            'service' => $s,
            'services' => $this->allServices(),
            'seo' => Seo::for('/services/'.$slug, [
                'title' => $s['t'].' — Services | Mostafij Emon',
                'description' => $s['short'] ?? '',
                'image' => $s['photo'] ?? null,
                'breadcrumbs' => [['Home', '/'], ['Services', '/services'], [$s['t'], '/services/'.$slug]],
                'nodes' => [[
                    '@type' => 'Service', '@id' => $origin.'/services/'.$slug, 'name' => $s['t'],
                    'description' => $s['short'] ?? '', 'provider' => ['@id' => $origin.'/#person'],
                    'url' => $origin.'/services/'.$slug, 'areaServed' => 'Worldwide',
                ]],
            ]),
        ]);
    }

    public function work(Request $request): Response
    {
        $this->guard($request, '/work');

        return Inertia::render('Work', [
            'projects' => $this->allProjects(),
            'seo' => Seo::for('/work', ['type' => 'CollectionPage', 'breadcrumbs' => [['Home', '/'], ['Work', '/work']]]),
        ]);
    }

    public function project(Request $request, string $slug): Response
    {
        $this->guard($request, '/work');
        $model = $this->visible(Project::query(), $request)->where('slug', $slug)->firstOrFail();
        $p = $model->toPublic();
        $origin = rtrim(config('app.url'), '/');

        return Inertia::render('Project', [
            'project' => $p,
            'projects' => $this->allProjects(),
            'seo' => Seo::for('/work/'.$slug, [
                'title' => $p['n'].' — WordPress Website Project | Mostafij Emon',
                'description' => $p['summary'] ?? '',
                'type' => 'WebPage',
                'image' => $p['img'] ?? null,
                'breadcrumbs' => [['Home', '/'], ['Work', '/work'], [$p['n'], '/work/'.$slug]],
                'nodes' => [array_filter([
                    '@type' => 'CreativeWork', 'name' => $p['n'], 'description' => $p['summary'] ?? null,
                    'creator' => ['@id' => $origin.'/#person'], 'url' => $origin.'/work/'.$slug,
                    'sameAs' => empty($p['concept']) ? ($p['url'] ?? null) : null,
                    'genre' => $p['ind'] ?? null,
                ])],
            ]),
        ]);
    }

    public function caseStudies(Request $request): Response
    {
        $this->guard($request, '/case-studies');

        return Inertia::render('CaseStudies', [
            'projects' => $this->allProjects(),
            'seo' => Seo::for('/case-studies', ['type' => 'CollectionPage', 'breadcrumbs' => [['Home', '/'], ['Work', '/work'], ['Case studies', '/case-studies']]]),
        ]);
    }

    public function products(Request $request): Response
    {
        $this->guard($request, '/products');

        return Inertia::render('Products', [
            'products' => $this->allProducts(),
            'seo' => Seo::for('/products', ['type' => 'CollectionPage', 'breadcrumbs' => [['Home', '/'], ['Products', '/products']]]),
        ]);
    }

    public function product(Request $request, string $slug): Response
    {
        $this->guard($request, '/products');
        $model = $this->visible(Product::query(), $request)->where('slug', $slug)->firstOrFail();
        $p = $model->toPublic();
        $origin = rtrim(config('app.url'), '/');

        return Inertia::render('Product', [
            'product' => $p,
            'products' => $this->allProducts(),
            'seo' => Seo::for('/products/'.$slug, [
                'title' => $p['name'].' — WordPress Plugin by Mostafij Emon',
                'description' => $p['desc'] ?? '',
                'breadcrumbs' => [['Home', '/'], ['Products', '/products'], [$p['name'], '/products/'.$slug]],
                'nodes' => [[
                    '@type' => 'SoftwareApplication', 'name' => $p['name'], 'description' => $p['desc'] ?? '',
                    'applicationCategory' => 'WordPress plugin', 'operatingSystem' => 'WordPress',
                    'author' => ['@id' => $origin.'/#person'], 'url' => $origin.'/products/'.$slug,
                ]],
            ]),
        ]);
    }

    public function engineering(Request $request): Response
    {
        $this->guard($request, '/engineering');

        return Inertia::render('Engineering', [
            'products' => $this->allProducts(),
            'seo' => Seo::for('/engineering', ['breadcrumbs' => [['Home', '/'], ['Engineering', '/engineering']]]),
        ]);
    }

    public function insights(Request $request): Response
    {
        $this->guard($request, '/insights');

        return Inertia::render('Insights', [
            'articles' => $this->allArticles(),
            'seo' => Seo::for('/insights', ['type' => 'CollectionPage', 'breadcrumbs' => [['Home', '/'], ['Insights', '/insights']]]),
        ]);
    }

    public function article(Request $request, string $slug): Response
    {
        $this->guard($request, '/insights');
        $model = $this->visible(Article::query(), $request)->where('slug', $slug)->firstOrFail();
        $a = $model->toPublic();
        $origin = rtrim(config('app.url'), '/');

        $faqs = [];
        foreach ($a['blocks'] ?? [] as $block) {
            if (($block[0] ?? '') === 'faq') {
                // Either one ['faq', question, answer] block or ['faq', [[q, a], ...]].
                $faqs = array_merge($faqs, is_array($block[1] ?? null) ? $block[1] : [[$block[1] ?? '', $block[2] ?? '']]);
            }
        }
        $nodes = [[
            '@type' => 'Article', 'headline' => $a['t'], 'description' => $a['ex'] ?? '',
            'image' => isset($a['img']) ? $origin.$a['img'] : null,
            'datePublished' => $a['date'] ?? null, 'dateModified' => $a['updated'] ?? ($a['date'] ?? null),
            'author' => ['@id' => $origin.'/#person'], 'publisher' => ['@id' => $origin.'/#person'],
            'mainEntityOfPage' => $origin.'/insights/'.$slug, 'articleSection' => $a['cat'] ?? null,
        ]];
        if ($faqs) {
            $nodes[] = Seo::faq($faqs);
        }

        return Inertia::render('Article', [
            'article' => $a,
            'articles' => $this->allArticles(),
            'seo' => Seo::for('/insights/'.$slug, [
                'title' => $a['t'].' | Mostafij Emon',
                'description' => $a['ex'] ?? '',
                'type' => 'Article',
                'image' => $a['img'] ?? null,
                'breadcrumbs' => [['Home', '/'], ['Insights', '/insights'], [$a['t'], '/insights/'.$slug]],
                'nodes' => $nodes,
            ]),
        ]);
    }

    public function lab(Request $request): Response
    {
        $this->guard($request, '/lab');

        return Inertia::render('Lab', [
            'projects' => $this->allProjects(),
            'seo' => Seo::for('/lab', ['breadcrumbs' => [['Home', '/'], ['Lab', '/lab']]]),
        ]);
    }

    public function legal(Request $request): Response
    {
        $route = '/'.$request->path();
        $page = $this->guard($request, $route);

        return Inertia::render('Legal', [
            'page' => ['title' => $page->h1 ?: $page->title, 'blocks' => $page->blocks ?? [], 'updated' => $page->updated_at?->toDateString()],
            'seo' => Seo::for($route, ['breadcrumbs' => [['Home', '/'], [$page->title, $route]]]),
        ]);
    }

    /** Pages created in the dashboard (template "custom"), served at their own route. */
    public function custom(Request $request): Response
    {
        $route = '/'.trim($request->path(), '/');
        $page = Page::where('route', $route)->where('template', 'custom')->first();
        abort_if(! $page || ($page->status !== 'published' && ! $request->user()?->canEdit()), 404);

        return Inertia::render('Legal', [
            'page' => ['title' => $page->h1 ?: $page->title, 'blocks' => $page->blocks ?? [], 'updated' => $page->updated_at?->toDateString()],
            'seo' => Seo::for($route, ['breadcrumbs' => [['Home', '/'], [$page->title, $route]]]),
        ]);
    }

    /** Everything the header search needs, fetched once when the search opens. */
    public function searchIndex(): JsonResponse
    {
        return response()->json([
            'services' => array_map(fn ($s) => ['label' => $s['t'], 'icon' => $s['icon'], 'href' => '/services/'.$s['slug']], $this->allServices()),
            'projects' => array_map(fn ($p) => ['label' => $p['n'], 'href' => '/work/'.$p['slug']], $this->allProjects()),
            'products' => array_map(fn ($p) => ['label' => $p['name'], 'icon' => $p['icon'], 'href' => '/products/'.$p['slug']], $this->allProducts()),
            'articles' => array_map(fn ($a) => ['label' => $a['t'], 'href' => '/insights/'.$a['slug']], $this->allArticles()),
        ])->header('Cache-Control', 'public, max-age=300');
    }

    private function guard(Request $request, string $route): Page
    {
        $page = Page::where('route', $route)->first();
        abort_if(! $page, 404);
        abort_if($page->status !== 'published' && ! $request->user()?->canEdit(), 404);

        return $page;
    }

    private function visible($query, Request $request)
    {
        return $request->user()?->canEdit() ? $query : $query->published();
    }

    private function allServices(): array
    {
        return Service::published()->ordered()->get()->map->toPublic()->all();
    }

    private function allProjects(): array
    {
        return Project::published()->ordered()->get()->map->toPublic()->all();
    }

    private function allProducts(): array
    {
        return Product::published()->ordered()->get()->map->toPublic()->all();
    }

    private function allArticles(): array
    {
        return Article::published()->orderByDesc('published_on')->get()->map->toPublic()->all();
    }
}
