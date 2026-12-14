<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Article;
use App\Models\Product;
use App\Models\Project;
use App\Models\Revision;
use App\Models\Service;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Articles, projects, products and services. Every collection stores its full record in `data`
 * (the same keys the public pages read), plus indexed title/category/status/featured columns.
 */
class ContentController extends Controller
{
    /** type => [model, title key in data, category key in data, public path prefix] */
    private const TYPES = [
        'articles' => [Article::class, 't', 'cat', '/insights/'],
        'projects' => [Project::class, 'n', 'cat', '/work/'],
        'products' => [Product::class, 'name', 'cat', '/products/'],
        'services' => [Service::class, 't', null, '/services/'],
    ];

    public function index(string $type): Response
    {
        [$model] = $this->type($type);

        return Inertia::render('Admin/Content', [
            'type' => $type,
            'types' => array_keys(self::TYPES),
            'items' => $model::query()->ordered()->get()->map(fn ($m) => $this->row($type, $m)),
            'template' => $this->blank($type),
        ]);
    }

    public function store(Request $request, string $type): RedirectResponse
    {
        [$model] = $this->type($type);
        $data = $this->validated($request, $type);
        abort_if($model::where('slug', $data['slug'])->exists(), 422, 'That slug is already used.');
        $item = $model::create($this->columns($type, $data) + ['sort' => ($model::max('sort') ?? 0) + 1]);
        Activity::record('Created '.Str::singular($type).' “'.$item->title.'”', 'Content');

        return back()->with('success', 'Created');
    }

    public function update(Request $request, string $type, int $id): RedirectResponse
    {
        [$model] = $this->type($type);
        /** @var Model $item */
        $item = $model::findOrFail($id);

        if ($request->has('data')) {
            $data = $this->validated($request, $type, $item);
            Revision::create(['subject_type' => $type, 'subject_id' => $item->id, 'user_id' => $request->user()->id, 'data' => $item->only(['slug', 'title', 'status', 'featured', 'data'])]);
            $item->fill($this->columns($type, $data))->save();
            Activity::record('Saved '.Str::singular($type).' “'.$item->title.'”', 'Content');

            return back()->with('success', 'Saved');
        }

        // Quick toggles from the list: status / featured / sort order.
        $quick = $request->validate([
            'status' => ['sometimes', Rule::in(['draft', 'published'])],
            'featured' => ['sometimes', 'boolean'],
            'sort' => ['sometimes', 'integer', 'min:0'],
        ]);
        $item->fill($quick)->save();
        Activity::record('Updated '.Str::singular($type).' “'.$item->title.'”', 'Content', $quick);

        return back();
    }

    public function destroy(string $type, int $id): RedirectResponse
    {
        [$model] = $this->type($type);
        $item = $model::findOrFail($id);
        $item->delete();
        Activity::record('Deleted '.Str::singular($type).' “'.$item->title.'”', 'Content');

        return back()->with('success', 'Deleted');
    }

    private function type(string $type): array
    {
        abort_unless(isset(self::TYPES[$type]), 404);

        return self::TYPES[$type];
    }

    private function row(string $type, Model $m): array
    {
        [, , , $prefix] = self::TYPES[$type];
        $d = $m->data ?? [];

        return [
            'id' => $m->id, 'slug' => $m->slug, 'title' => $m->title, 'category' => $m->category,
            'status' => $m->status, 'featured' => (bool) $m->featured, 'sort' => $m->sort,
            'image' => $d['img'] ?? ($d['photo'] ?? null),
            'sub' => match ($type) {
                'articles' => trim(($d['cat'] ?? '').' · '.($d['date'] ?? ''), ' ·'),
                'projects' => trim(($d['ind'] ?? '').' · '.($d['loc'] ?? ''), ' ·'),
                'products' => $d['tag'] ?? '',
                default => $d['short'] ?? '',
            },
            'url' => $prefix.$m->slug,
            'updated_at' => $m->updated_at?->toIso8601String(),
            'data' => $d,
        ];
    }

    /** Empty record with every key the public pages expect, used by "New …". */
    private function blank(string $type): array
    {
        return match ($type) {
            'articles' => ['slug' => '', 't' => '', 'cat' => 'SEO', 'img' => '', 'date' => now()->toDateString(), 'updated' => now()->toDateString(), 'ex' => '', 'blocks' => [['p', '']]],
            'projects' => ['slug' => '', 'url' => '', 'domain' => '', 'n' => '', 'ind' => '', 'cat' => 'Healthcare', 'loc' => '', 'img' => '', 'shot' => '', 'idx' => 0, 'type' => 'concept', 'icon' => 'globe', 'photo' => '', 'concept' => false, 'summary' => '', 'challenge' => '', 'approach' => '', 'feats' => [], 'stack' => ['WordPress']],
            'products' => ['slug' => '', 'name' => '', 'icon' => 'plug', 'cat' => 'SEO', 'tag' => '', 'photo' => '', 'desc' => '', 'long' => [''], 'features' => [], 'steps' => []],
            default => ['slug' => '', 't' => '', 'icon' => 'wrench', 'img' => '', 'photo' => '', 'short' => '', 'body' => [''], 'problems' => [], 'deliver' => [], 'tech' => []],
        };
    }

    private function validated(Request $request, string $type, ?Model $item = null): array
    {
        [, $titleKey] = self::TYPES[$type];
        $request->validate([
            'slug' => ['required', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'featured' => ['boolean'],
            'data' => ['required', 'array'],
            'data.'.$titleKey => ['required', 'string', 'max:200'],
        ], ['slug.regex' => 'Use lowercase letters, numbers and hyphens.', 'data.'.$titleKey.'.required' => 'A title is required.']);

        $slug = $request->input('slug');
        [$model] = self::TYPES[$type];
        abort_if($model::where('slug', $slug)->when($item, fn ($q) => $q->whereKeyNot($item->id))->exists(), 422, 'That slug is already used.');

        return $request->only(['slug', 'status', 'featured', 'data']);
    }

    private function columns(string $type, array $in): array
    {
        [, $titleKey, $catKey] = self::TYPES[$type];
        $data = $in['data'];
        $data['slug'] = $in['slug'];

        return array_filter([
            'slug' => $in['slug'],
            'title' => $data[$titleKey],
            'category' => $catKey ? ($data[$catKey] ?? null) : null,
            'status' => $in['status'],
            'featured' => (bool) ($in['featured'] ?? false),
            'data' => $data,
            'published_on' => $type === 'articles' ? ($data['date'] ?? null) : null,
            'updated_on' => $type === 'articles' ? ($data['updated'] ?? ($data['date'] ?? null)) : null,
        ], fn ($v) => $v !== null);
    }
}
