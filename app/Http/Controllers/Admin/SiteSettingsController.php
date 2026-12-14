<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Integration;
use App\Models\NavigationItem;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Navigation, Settings and Integrations modules. */
class SiteSettingsController extends Controller
{
    public function navigation(): Response
    {
        return Inertia::render('Admin/Navigation', ['items' => NavigationItem::orderBy('sort')->get()]);
    }

    public function updateNavigation(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'items' => ['required', 'array'],
            'items.*.id' => ['required', 'integer', 'exists:navigation_items,id'],
            'items.*.label' => ['required', 'string', 'max:40'],
            'items.*.visible' => ['required', 'boolean'],
        ]);
        foreach ($data['items'] as $i => $item) {
            NavigationItem::whereKey($item['id'])->update(['label' => $item['label'], 'visible' => $item['visible'], 'sort' => $i]);
        }
        Activity::record('Updated the main menu', 'Site');

        return back()->with('success', 'Menu saved');
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'site' => Setting::get('site', []),
            'seoDefaults' => Setting::get('seo_defaults', []),
            'ownerEmail' => config('site.owner_email'),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'site.name' => ['required', 'string', 'max:120'],
            'site.role' => ['nullable', 'string', 'max:160'],
            'site.tagline' => ['nullable', 'string', 'max:400'],
            'site.email' => ['required', 'email', 'max:190'],
            'site.phone' => ['nullable', 'string', 'max:40'],
            'site.location' => ['nullable', 'string', 'max:120'],
            'site.since' => ['nullable', 'string', 'max:10'],
            'site.whatsapp' => ['nullable', 'url', 'max:255'],
            'site.github' => ['nullable', 'url', 'max:255'],
            'site.wordpress_org' => ['nullable', 'url', 'max:255'],
            'site.linkedin' => ['nullable', 'url', 'max:255'],
            'site.accepting_projects' => ['boolean'],
            // Path or URL of the CV PDF (upload it in Media). Empty hides the home page's DOWNLOAD CV button.
            'site.cv_url' => ['nullable', 'string', 'max:255'],
            'seoDefaults.title_suffix' => ['nullable', 'string', 'max:60'],
            'seoDefaults.og_image' => ['nullable', 'string', 'max:255'],
            'seoDefaults.twitter_card' => ['nullable', 'in:summary,summary_large_image'],
        ]);
        Setting::put('site', array_merge(Setting::get('site', []), $data['site']));
        Setting::put('seo_defaults', array_merge(Setting::get('seo_defaults', []), $data['seoDefaults'] ?? []));
        Activity::record('Updated site settings', 'Site');

        return back()->with('success', 'Settings saved');
    }

    public function integrations(): Response
    {
        return Inertia::render('Admin/Integrations', [
            // Credentials never leave the server: only whether a value is stored.
            'integrations' => Integration::orderBy('id')->get()->map(fn (Integration $i) => [
                'id' => $i->id, 'key' => $i->key, 'name' => $i->name, 'description' => $i->description,
                'status' => $i->status, 'connected_at' => $i->connected_at?->toIso8601String(),
                'has_value' => ! empty($i->credentials['value'] ?? null),
            ]),
        ]);
    }

    public function updateIntegration(Request $request, Integration $integration): RedirectResponse
    {
        abort_unless($request->user()->isOwner(), 403, 'Only the owner can manage integrations.');
        $data = $request->validate(['value' => ['nullable', 'string', 'max:500'], 'disconnect' => ['boolean']]);
        if ($data['disconnect'] ?? false) {
            $integration->fill(['credentials' => null, 'status' => 'disconnected', 'connected_at' => null])->save();
            Activity::record('Disconnected '.$integration->name, 'Integrations');

            return back()->with('success', $integration->name.' disconnected');
        }
        $request->validate(['value' => ['required']]);
        // Stored encrypted. "Saved" is the honest state: the value is kept for use; no remote
        // verification call is made from this dashboard.
        $integration->fill(['credentials' => ['value' => $data['value']], 'status' => 'saved', 'connected_at' => now()])->save();
        Activity::record('Saved credentials for '.$integration->name, 'Integrations');

        return back()->with('success', $integration->name.' saved');
    }
}
