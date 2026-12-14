<?php

use App\Models\Article;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\Redirect;
use App\Models\SeoMeta;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;

dataset('public pages', [
    ['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/work', 'Work'],
    ['/case-studies', 'CaseStudies'], ['/products', 'Products'], ['/engineering', 'Engineering'],
    ['/insights', 'Insights'], ['/lab', 'Lab'], ['/contact', 'Contact'],
    ['/privacy-policy', 'Legal'], ['/terms', 'Legal'],
]);

test('every public page renders with its SEO graph and no dashboard references', function (string $url, string $component) {
    $response = $this->get($url);

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component($component)
        ->has('seo.title')
        ->has('seo.description')
        ->where('seo.schema.@context', 'https://schema.org')
        ->where('seo.schema.@graph.0.@type', 'Person')
        ->where('seo.schema.@graph.1.@type', 'WebSite'));

    expect($response->getContent())->not->toContain('/admin')->not->toContain('adminBadges');
})->with('public pages');

test('detail pages render and unknown slugs 404', function () {
    $project = Project::first();
    $product = Product::first();
    $article = Article::first();

    $this->get('/work/'.$project->slug)->assertOk()->assertInertia(fn (Assert $p) => $p->component('Project')->where('project.slug', $project->slug));
    $this->get('/products/'.$product->slug)->assertOk()->assertInertia(fn (Assert $p) => $p->component('Product')->where('product.slug', $product->slug));
    $this->get('/insights/'.$article->slug)->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('Article')
        ->where('seo.schema.@graph.3.@type', 'BreadcrumbList')
        ->where('seo.schema.@graph.4.@type', 'Article'));

    $this->get('/work/nope')->assertNotFound();
    $this->get('/services/nope')->assertNotFound();
    $this->get('/products/nope')->assertNotFound();
    $this->get('/insights/nope')->assertNotFound();
    $this->get('/definitely-not-a-page')->assertNotFound();
});

test('draft pages and items 404 for guests but are previewable by editors', function () {
    Page::where('route', '/lab')->update(['status' => 'draft']);
    $project = Project::first();
    $project->update(['status' => 'draft']);

    $this->get('/lab')->assertNotFound();
    $this->get('/work/'.$project->slug)->assertNotFound();

    $editor = User::factory()->create(['role' => 'editor']);
    $this->actingAs($editor)->get('/lab')->assertOk();
    $this->actingAs($editor)->get('/work/'.$project->slug)->assertOk();
});

test('redirects from the dashboard are applied before routing', function () {
    $this->get('/blog')->assertRedirect('/insights')->assertStatus(301);

    Redirect::create(['from_path' => '/old-page', 'to_path' => null, 'code' => 410]);
    Cache::forget('redirects');
    $this->get('/old-page')->assertStatus(410);
});

test('each service has its own detail page', function () {
    $service = Service::first();

    $this->get('/services/'.$service->slug)->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('Service')
        ->where('service.slug', $service->slug)
        ->where('seo.canonical', config('app.url').'/services/'.$service->slug)
        ->has('services'));

    expect($this->get('/sitemap.xml')->getContent())->toContain('/services/'.$service->slug.'<');

    $service->update(['status' => 'draft']);
    $this->get('/services/'.$service->slug)->assertNotFound();
});

test('sitemap lists only published, indexable pages', function () {
    Page::where('route', '/lab')->update(['status' => 'draft']);
    SeoMeta::where('route', '/terms')->update(['robots_index' => false]);
    Project::first()->update(['status' => 'draft']);

    $xml = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8')->getContent();

    expect($xml)
        ->toContain('<loc>'.config('app.url').'/</loc>')
        ->toContain('/work/'.Project::skip(1)->first()->slug)
        ->not->toContain('/lab<')
        ->not->toContain('/terms<')
        ->not->toContain('/work/'.Project::first()->slug.'<');
});

test('robots.txt and llms.txt are generated from settings', function () {
    $robots = $this->get('/robots.txt')->assertOk()->getContent();
    expect($robots)->toContain('Disallow: /admin')->toContain('User-agent: GPTBot')->toContain('Sitemap: ');

    $llms = $this->get('/llms.txt')->assertOk()->getContent();
    expect($llms)->toContain('# Mostafij Emon')->toContain('## WordPress plugins')->toContain('/products/');
});

test('the logged-in admin bar appears only for signed-in users', function () {
    $this->get('/')->assertInertia(fn (Assert $p) => $p->where('auth.user', null));
    $owner = User::factory()->create();
    $this->actingAs($owner)->get('/')->assertInertia(fn (Assert $p) => $p->where('auth.user.role', 'owner'));
});
