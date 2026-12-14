<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Article;
use App\Models\Inquiry;
use App\Models\Integration;
use App\Models\Media;
use App\Models\Product;
use App\Models\Project;
use App\Models\Redirect;
use App\Support\AdminPages;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Admin/Overview', [
            'pages' => AdminPages::rows(),
            'counts' => [
                'articles' => Article::count(),
                'projects' => Project::count(),
                'products' => Product::count(),
                'media' => Media::count(),
                'missingAlt' => Media::where(fn ($q) => $q->whereNull('alt')->orWhere('alt', ''))->count(),
                'redirects' => Redirect::where('active', true)->count(),
                'integrations' => Integration::whereIn('status', ['connected', 'saved'])->count(),
                'integrationsTotal' => Integration::count(),
                'newInquiries' => Inquiry::whereNull('read_at')->count(),
            ],
            'inquiries' => Inquiry::latest()->limit(5)->get(['id', 'name', 'email', 'service', 'budget', 'created_at', 'read_at']),
            'activity' => Activity::with('user:id,name')->latest('id')->limit(8)->get(),
        ]);
    }

    /** "Edit this page" from the public admin bar: open the editor that owns a public path. */
    public function edit(Request $request): RedirectResponse
    {
        $path = '/'.trim((string) $request->query('path', '/'), '/');
        $collections = ['/services/' => [\App\Models\Service::class, 'services'], '/work/' => [Project::class, 'projects'], '/products/' => [Product::class, 'products'], '/insights/' => [Article::class, 'articles']];
        foreach ($collections as $prefix => [$model, $type]) {
            if (str_starts_with($path, $prefix) && ($id = $model::where('slug', substr($path, strlen($prefix)))->value('id'))) {
                return redirect('/admin/content/'.$type.'?edit='.$id);
            }
        }
        $page = \App\Models\Page::where('route', $path)->first();

        return redirect($page ? '/admin/pages?edit='.$page->id : '/admin/pages');
    }
}
