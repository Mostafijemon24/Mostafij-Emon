<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Inquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public const STATUSES = ['new', 'replied', 'won', 'lost', 'spam'];

    public function index(): Response
    {
        return Inertia::render('Admin/Inquiries', [
            'inquiries' => Inquiry::latest()->get(),
            'statuses' => self::STATUSES,
        ]);
    }

    public function update(Request $request, Inquiry $inquiry): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'read' => ['sometimes', 'boolean'],
        ]);
        if (array_key_exists('read', $data)) {
            $inquiry->read_at = $data['read'] ? ($inquiry->read_at ?? now()) : null;
        }
        if (isset($data['status'])) {
            $inquiry->status = $data['status'];
            $inquiry->read_at ??= now();
        }
        $inquiry->save();
        Activity::record('Updated enquiry from “'.$inquiry->name.'”', 'Inquiries');

        return back();
    }

    public function destroy(Inquiry $inquiry): RedirectResponse
    {
        $inquiry->delete();
        Activity::record('Deleted enquiry from “'.$inquiry->name.'”', 'Inquiries');

        return back()->with('success', 'Enquiry deleted');
    }
}
