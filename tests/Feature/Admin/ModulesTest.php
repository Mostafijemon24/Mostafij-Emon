<?php

use App\Models\Activity;
use App\Models\Article;
use App\Models\Inquiry;
use App\Models\Integration;
use App\Models\Media;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\Project;
use App\Models\Redirect;
use App\Models\SeoMeta;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;

beforeEach(function () {
    $this->owner = User::factory()->create(['role' => 'owner']);
    $this->actingAs($this->owner);
});

test('pages: create, publish, edit body, revision restore and delete a custom page', function () {
    $this->post('/admin/pages', ['title' => 'Pricing', 'slug' => 'pricing', 'status' => 'draft', 'blocks' => [['p', 'Hello']]])->assertRedirect();
    $page = Page::where('route', '/pricing')->firstOrFail();
    auth()->logout();
    $this->get('/pricing')->assertNotFound();

    $this->actingAs($this->owner)->put('/admin/pages/'.$page->id, ['title' => 'Pricing', 'status' => 'published', 'blocks' => [['h2', 'Plans'], ['p', 'Ask for a quote.']]])->assertRedirect();
    auth()->logout();
    $this->get('/pricing')->assertOk()->assertInertia(fn ($p) => $p->component('Legal')->where('page.blocks.0.1', 'Plans'));

    $revision = \App\Models\Revision::where('subject_id', $page->id)->firstOrFail();
    $this->actingAs($this->owner)->post("/admin/pages/{$page->id}/revisions/{$revision->id}/restore")->assertRedirect();
    expect($page->fresh()->status)->toBe('draft');

    $this->delete('/admin/pages/'.$page->id)->assertRedirect();
    expect(Page::where('route', '/pricing')->exists())->toBeFalse();
});

test('pages: built-in pages cannot be deleted and reserved slugs are refused', function () {
    $this->delete('/admin/pages/'.Page::where('route', '/about')->value('id'))->assertStatus(422);
    $this->post('/admin/pages', ['title' => 'X', 'slug' => 'about', 'status' => 'draft'])->assertStatus(422);
    $this->post('/admin/pages', ['title' => 'X', 'slug' => 'Bad Slug', 'status' => 'draft'])->assertSessionHasErrors('slug');
});

test('content: edit an article keeps unknown keys and updates the public page', function () {
    $article = Article::first();
    $data = $article->data;
    $data['t'] = 'A new headline';

    $this->put('/admin/content/articles/'.$article->id, ['slug' => $article->slug, 'status' => 'published', 'featured' => true, 'data' => $data])->assertRedirect();
    expect($article->fresh()->title)->toBe('A new headline')
        ->and($article->fresh()->data['blocks'])->toEqual($article->data['blocks']);
    $this->get('/insights/'.$article->slug)->assertInertia(fn ($p) => $p->where('article.t', 'A new headline'));
});

test('content: create, toggle and delete a project', function () {
    $this->post('/admin/content/projects', ['slug' => 'new-site', 'status' => 'published', 'featured' => false, 'data' => ['n' => 'New Site', 'cat' => 'Business']])->assertRedirect();
    $p = Project::where('slug', 'new-site')->firstOrFail();
    $this->put('/admin/content/projects/'.$p->id, ['status' => 'draft'])->assertRedirect();
    expect($p->fresh()->status)->toBe('draft');
    $this->delete('/admin/content/projects/'.$p->id)->assertRedirect();
    expect(Project::where('slug', 'new-site')->exists())->toBeFalse();
    $this->post('/admin/content/projects', ['slug' => Project::first()->slug, 'status' => 'draft', 'data' => ['n' => 'Dup']])->assertStatus(422);
});

test('seo: per-page meta drives the public page and validates JSON-LD', function () {
    $page = Page::where('route', '/about')->first();
    $this->put('/admin/seo/'.$page->id, ['seo_title' => 'About me', 'meta_description' => 'Desc', 'robots_index' => false, 'schema_type' => 'ProfilePage'])->assertRedirect();
    $this->get('/about')->assertInertia(fn ($p) => $p->where('seo.title', 'About me | Mostafij Emon')->where('seo.robots', 'noindex, follow'));
    $this->put('/admin/seo/'.$page->id, ['schema_json' => '{not json'])->assertSessionHasErrors('schema_json');
});

test('technical: redirects and robots settings', function () {
    $this->post('/admin/technical/redirects', ['from_path' => 'old-url/', 'to_path' => '/work', 'code' => 301])->assertRedirect();
    expect(Redirect::where('from_path', '/old-url')->value('to_path'))->toBe('/work');
    auth()->logout();
    $this->get('/old-url')->assertRedirect('/work');

    $this->actingAs($this->owner)->post('/admin/technical/redirects', ['from_path' => '/old-url', 'to_path' => '/x', 'code' => 301])->assertSessionHasErrors('from_path');
    $this->put('/admin/technical/robots', ['disallow' => ['/admin', '/private'], 'extra' => ''])->assertRedirect();
    auth()->logout();
    expect($this->get('/robots.txt')->getContent())->toContain('Disallow: /private');
});

test('ai search: crawler policy and entity profile', function () {
    $this->put('/admin/ai-search', ['crawlers' => ['GPTBot' => false, 'ClaudeBot' => true]])->assertRedirect();
    expect(Setting::get('ai_crawlers'))->toBe(['GPTBot' => false, 'ClaudeBot' => true]);
    $this->put('/admin/ai-search', ['entity' => ['name' => 'Mostafij Emon', 'same_as' => ['https://github.com/example']]])->assertRedirect();
    auth()->logout();
    $this->get('/')->assertInertia(fn ($p) => $p->where('seo.schema.@graph.0.sameAs.0', 'https://github.com/example'));
});

test('navigation and settings are reflected on the public site', function () {
    $items = NavigationItem::orderBy('sort')->get()->map(fn ($i) => ['id' => $i->id, 'label' => $i->label, 'visible' => $i->key !== 'insights'])->reverse()->values()->all();
    $this->put('/admin/navigation', ['items' => $items])->assertRedirect();

    $site = Setting::get('site');
    $site['phone'] = '+880 1111 222333';
    $this->put('/admin/settings', ['site' => $site, 'seoDefaults' => ['twitter_card' => 'summary']])->assertRedirect();

    auth()->logout();
    $this->get('/')->assertInertia(fn ($p) => $p
        ->where('nav.0.key', 'contact')
        ->where('nav', fn ($nav) => collect($nav)->pluck('key')->doesntContain('insights'))
        ->where('site.phone', '+880 1111 222333'));
});

test('media: update alt text, upload and delete an upload', function () {
    $media = Media::first();
    $this->put('/admin/media/'.$media->id, ['alt' => 'A clear description'])->assertRedirect();
    expect($media->fresh()->alt)->toBe('A clear description');

    $this->post('/admin/media', ['files' => [UploadedFile::fake()->image('Team Photo.jpg', 40, 30)]])->assertRedirect();
    $upload = Media::where('folder', 'uploads')->latest('id')->firstOrFail();
    expect(File::exists(public_path(ltrim($upload->path, '/'))))->toBeTrue()->and($upload->width)->toBe(40);
    $this->delete('/admin/media/'.$upload->id)->assertRedirect();
    expect(File::exists(public_path(ltrim($upload->path, '/'))))->toBeFalse();

    $this->post('/admin/media', ['files' => [UploadedFile::fake()->create('script.php', 1)]])->assertSessionHasErrors('files.0');
});

test('integrations: credentials are stored encrypted and never sent to the browser', function () {
    $ga = Integration::where('key', 'ga4')->first();
    $this->put('/admin/integrations/'.$ga->id, ['value' => 'G-SECRET123'])->assertRedirect();
    expect($ga->fresh()->credentials['value'])->toBe('G-SECRET123')
        ->and(\DB::table('integrations')->where('id', $ga->id)->value('credentials'))->not->toContain('G-SECRET123');
    $html = $this->get('/admin/integrations')->getContent();
    expect($html)->not->toContain('G-SECRET123')->toContain('has_value');
});

test('inquiries: read, status and delete', function () {
    $inq = Inquiry::create(['service' => 'SEO', 'budget' => '$15k+', 'timeline' => 'ASAP', 'name' => 'Ada', 'email' => 'ada@example.com', 'message' => str_repeat('x', 30)]);
    $this->patch('/admin/inquiries/'.$inq->id, ['read' => true])->assertRedirect();
    expect($inq->fresh()->read_at)->not->toBeNull();
    $this->patch('/admin/inquiries/'.$inq->id, ['status' => 'won'])->assertRedirect();
    expect($inq->fresh()->status)->toBe('won');
    $this->delete('/admin/inquiries/'.$inq->id)->assertRedirect();
    expect(Inquiry::count())->toBe(0);
    expect(Activity::where('subject', 'Inquiries')->count())->toBe(3);
});

test('the owner cannot demote or delete themselves', function () {
    $this->put('/admin/audit/users/'.$this->owner->id, ['role' => 'viewer'])->assertStatus(422);
    $this->delete('/admin/audit/users/'.$this->owner->id)->assertStatus(422);
});

test('"Edit this page" opens the editor that owns a public path', function () {
    $this->get('/admin/edit?path=/about')->assertRedirect('/admin/pages?edit='.Page::where('route', '/about')->value('id'));
    $this->get('/admin/edit?path=/work/'.Project::first()->slug)->assertRedirect('/admin/content/projects?edit='.Project::first()->id);
    $this->get('/admin/edit?path=/insights/'.Article::first()->slug)->assertRedirect('/admin/content/articles?edit='.Article::first()->id);
});
