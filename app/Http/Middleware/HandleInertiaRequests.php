<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\NavigationItem;
use App\Models\Setting;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // Guests must never receive dashboard routes in the page source.
        if (! $request->user()) {
            config(['ziggy.except' => ['dashboard', 'profile.*', 'admin', 'admin.*']]);
        }

        // Sidebar counters, only sent inside the dashboard (never to guests).
        $admin = $request->user() && $request->is('admin', 'admin/*') ? ['adminBadges' => fn () => [
            'pages' => \App\Models\Page::count(),
            'content' => \App\Models\Article::count() + \App\Models\Project::count() + \App\Models\Product::count(),
            'media' => \App\Models\Media::where(fn ($q) => $q->whereNull('alt')->orWhere('alt', ''))->count(),
            'inquiries' => \App\Models\Inquiry::whereNull('read_at')->count(),
        ]] : [];

        return [
            ...parent::share($request),
            ...$admin,
            'auth' => [
                'user' => $request->user()?->only(['id', 'name', 'email', 'role']),
            ],
            // Site identity and menu, editable in the dashboard (Settings and Navigation).
            'site' => fn () => Setting::get('site', []),
            'nav' => fn () => NavigationItem::where('visible', true)->orderBy('sort')->get(['key', 'label', 'href'])->all(),
            'flash' => fn () => ['success' => $request->session()->get('success'), 'error' => $request->session()->get('error')],
            'ziggy' => fn () => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
        ];
    }
}
