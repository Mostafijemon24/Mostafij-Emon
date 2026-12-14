<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Page;
use App\Models\Revision;
use App\Models\SeoMeta;
use App\Support\AdminPages;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    /** Routes the application itself serves; a custom page cannot take them. */
    private const RESERVED = ['/', '/about', '/services', '/work', '/case-studies', '/products', '/engineering', '/insights', '/lab', '/contact', '/privacy-policy', '/terms', '/login', '/logout', '/admin', '/profile', '/sitemap.xml', '/robots.txt', '/llms.txt', '/search-index.json', '/forgot-password', '/reset-password', '/up'];

    public function index(): Response
    {
        return Inertia::render('Admin/Pages', [
            'pages' => AdminPages::rows(),
            'revisions' => Revision::where('subject_type', 'page')->with('user:id,name')->latest('id')->limit(200)->get(['id', 'subject_id', 'user_id', 'created_at']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $route = '/'.$data['slug'];
        abort_if(in_array($route, self::RESERVED, true) || str_starts_with($route, '/admin') || Page::where('route', $route)->exists(), 422, 'That address is already in use.');

        $page = Page::create([
            'title' => $data['title'], 'h1' => $data['h1'] ?? null, 'route' => $route, 'template' => 'custom',
            'status' => $data['status'], 'blocks' => $data['blocks'] ?? [], 'published_at' => $data['status'] === 'published' ? now() : null,
        ]);
        SeoMeta::create(['route' => $route, 'schema_type' => 'WebPage']);
        Activity::record('Created page “'.$page->title.'”', 'Content');

        return back()->with('success', 'Page created');
    }

    public function update(Request $request, Page $page): RedirectResponse
    {
        $data = $this->validated($request, $page);
        Revision::create(['subject_type' => 'page', 'subject_id' => $page->id, 'user_id' => $request->user()->id, 'data' => $page->only(['title', 'h1', 'status', 'blocks', 'route'])]);

        $page->fill([
            'title' => $data['title'],
            'h1' => $data['h1'] ?? null,
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? ($page->published_at ?? now()) : null,
        ]);
        if (in_array($page->template, ['legal', 'custom'], true)) {
            $page->blocks = $data['blocks'] ?? [];
        }
        if ($page->template === 'custom' && isset($data['slug']) && '/'.$data['slug'] !== $page->route) {
            $new = '/'.$data['slug'];
            abort_if(in_array($new, self::RESERVED, true) || Page::where('route', $new)->exists(), 422, 'That address is already in use.');
            SeoMeta::where('route', $page->route)->update(['route' => $new]);
            $page->route = $new;
        }
        $page->save();
        Activity::record(($page->wasChanged('status') ? ($page->status === 'published' ? 'Published' : 'Unpublished') : 'Saved').' page “'.$page->title.'”', 'Content');

        return back()->with('success', 'Saved');
    }

    public function restore(Request $request, Page $page, Revision $revision): RedirectResponse
    {
        abort_unless($revision->subject_type === 'page' && $revision->subject_id === $page->id, 404);
        Revision::create(['subject_type' => 'page', 'subject_id' => $page->id, 'user_id' => $request->user()->id, 'data' => $page->only(['title', 'h1', 'status', 'blocks', 'route'])]);
        $page->fill(collect($revision->data)->only(['title', 'h1', 'status', 'blocks'])->all())->save();
        Activity::record('Restored a revision of “'.$page->title.'”', 'Content');

        return back()->with('success', 'Revision restored');
    }

    public function destroy(Page $page): RedirectResponse
    {
        abort_unless($page->template === 'custom', 422, 'Built-in pages can be unpublished but not deleted.');
        SeoMeta::where('route', $page->route)->delete();
        $page->delete();
        Activity::record('Deleted page “'.$page->title.'”', 'Content');

        return back()->with('success', 'Page deleted');
    }

    private function validated(Request $request, ?Page $page = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'h1' => ['nullable', 'string', 'max:200'],
            'slug' => [$page ? 'sometimes' : 'required', 'string', 'max:80', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'blocks' => ['nullable', 'array', 'max:200'],
            'blocks.*' => ['array', 'size:2'],
            'blocks.*.0' => ['required', Rule::in(['p', 'h2', 'ul'])],
            'blocks.*.1' => ['required'],
        ], ['slug.regex' => 'Use lowercase letters, numbers and hyphens.']);
    }
}
