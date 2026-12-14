<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\SeoFilesController;
use App\Models\Activity;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AiSearchController extends Controller
{
    /** Known crawlers with the organisation behind each, for the policy table. */
    public const CRAWLERS = [
        'GPTBot' => 'OpenAI (training)', 'OAI-SearchBot' => 'OpenAI (ChatGPT search)', 'ChatGPT-User' => 'OpenAI (user browsing)',
        'ClaudeBot' => 'Anthropic', 'Claude-SearchBot' => 'Anthropic (search)', 'PerplexityBot' => 'Perplexity',
        'Google-Extended' => 'Google AI (Gemini)', 'Applebot-Extended' => 'Apple Intelligence', 'CCBot' => 'Common Crawl', 'Bytespider' => 'ByteDance',
    ];

    public function show(): Response
    {
        return Inertia::render('Admin/AiSearch', [
            'entity' => Setting::get('entity_profile', []),
            'crawlers' => collect(Setting::get('ai_crawlers', []))->map(fn ($on, $name) => ['name' => $name, 'org' => self::CRAWLERS[$name] ?? '', 'on' => (bool) $on])->values(),
            'llms' => SeoFilesController::llmsText(),
            'robots' => SeoFilesController::robotsText(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'entity' => ['sometimes', 'array'],
            'entity.name' => ['required_with:entity', 'string', 'max:120'],
            'entity.job_title' => ['nullable', 'string', 'max:160'],
            'entity.description' => ['nullable', 'string', 'max:600'],
            'entity.knows_about' => ['nullable', 'array', 'max:30'],
            'entity.knows_about.*' => ['string', 'max:80'],
            'entity.area_served' => ['nullable', 'array', 'max:30'],
            'entity.area_served.*' => ['string', 'max:80'],
            'entity.same_as' => ['nullable', 'array', 'max:20'],
            'entity.same_as.*' => ['url', 'max:255'],
            'crawlers' => ['sometimes', 'array'],
            'crawlers.*' => ['boolean'],
        ]);
        if (isset($data['entity'])) {
            Setting::put('entity_profile', $data['entity']);
            Activity::record('Updated entity profile', 'AI search');
        }
        if (isset($data['crawlers'])) {
            Setting::put('ai_crawlers', array_map('boolval', $data['crawlers']));
            Activity::record('Updated AI crawler policy', 'AI search');
        }

        return back()->with('success', 'Saved');
    }
}
