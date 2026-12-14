<?php

namespace App\Http\Controllers;

use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use App\Models\Page;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function show(Request $request): Response
    {
        $page = Page::where('route', '/contact')->first();
        abort_if(! $page || ($page->status !== 'published' && ! $request->user()?->canEdit()), 404);

        return Inertia::render('Contact', [
            'options' => [
                'services' => array_keys(Inquiry::SERVICES),
                'budgets' => Inquiry::BUDGETS,
                'timelines' => Inquiry::TIMELINES,
            ],
            'preselectedService' => Inquiry::serviceForSlug($request->query('service')),
            'seo' => Seo::for('/contact', ['type' => 'ContactPage', 'breadcrumbs' => [['Home', '/'], ['Contact', '/contact']]]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        // Honeypot: real visitors never see or fill this field. Bots get a normal-looking success.
        if (filled($request->input('fax_number'))) {
            return back();
        }

        $data = $request->validate([
            'service' => ['required', Rule::in([...array_keys(Inquiry::SERVICES), ...Inquiry::EXTRA_SERVICES])],
            'budget' => ['required', Rule::in(Inquiry::BUDGETS)],
            'timeline' => ['required', Rule::in(Inquiry::TIMELINES)],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'website' => ['nullable', 'string', 'max:255'],
            'message' => ['required', 'string', 'min:20', 'max:5000'],
        ], [
            'service.*' => 'Please choose what you need to continue.',
            'budget.*' => 'Please choose a budget and a timeline.',
            'timeline.*' => 'Please choose a budget and a timeline.',
            'name.required' => 'Please enter your name.',
            'email.*' => 'Please enter a valid email.',
            'message.required' => 'A sentence or two (20+ characters) helps.',
            'message.min' => 'A sentence or two (20+ characters) helps.',
        ]);

        $inquiry = Inquiry::create($data);

        // The enquiry is already saved; a mail outage must not turn into an error for the visitor.
        try {
            Mail::to(config('site.owner_email'))->send(new InquiryReceived($inquiry));
        } catch (\Throwable $e) {
            report($e);
        }

        return back();
    }
}
