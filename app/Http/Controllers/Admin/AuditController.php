<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Article;
use App\Models\Inquiry;
use App\Models\Media;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\Redirect;
use App\Models\SeoMeta;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Security & audit: activity log, content backups and users & roles (owner only). */
class AuditController extends Controller
{
    public function show(Request $request): Response
    {
        return Inertia::render('Admin/Audit', [
            'log' => Activity::with('user:id,name')->latest('id')->limit(300)->get(),
            'users' => $request->user()->isOwner() ? User::orderBy('id')->get(['id', 'name', 'email', 'role', 'created_at']) : [],
            'roles' => User::ROLES,
        ]);
    }

    /** Download every piece of site content as JSON (no passwords or integration secrets). */
    public function backup(Request $request): StreamedResponse
    {
        abort_unless($request->user()->isOwner(), 403);
        Activity::record('Downloaded a content backup', 'Security');
        $data = [
            'exported_at' => now()->toIso8601String(),
            'pages' => Page::all(), 'seo_meta' => SeoMeta::all(), 'services' => Service::all(), 'projects' => Project::all(),
            'products' => Product::all(), 'articles' => Article::all(), 'media' => Media::all(), 'redirects' => Redirect::all(),
            'navigation' => NavigationItem::all(), 'settings' => Setting::all(), 'inquiries' => Inquiry::all(),
        ];

        return response()->streamDownload(fn () => print (json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)), 'site-backup-'.now()->format('Y-m-d-His').'.json', ['Content-Type' => 'application/json']);
    }

    public function storeUser(Request $request): RedirectResponse
    {
        abort_unless($request->user()->isOwner(), 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'role' => ['required', Rule::in(User::ROLES)],
            'password' => ['required', Password::defaults()],
        ]);
        $user = User::create(['name' => $data['name'], 'email' => $data['email'], 'role' => $data['role'], 'password' => Hash::make($data['password']), 'email_verified_at' => now()]);
        Activity::record('Added user '.$user->email.' ('.$user->role.')', 'Security');

        return back()->with('success', 'User added');
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()->isOwner(), 403);
        $data = $request->validate(['role' => ['required', Rule::in(User::ROLES)]]);
        abort_if($user->is($request->user()) && $data['role'] !== 'owner', 422, 'You cannot remove your own owner role.');
        $user->update($data);
        Activity::record('Changed role of '.$user->email.' to '.$user->role, 'Security');

        return back()->with('success', 'Role updated');
    }

    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()->isOwner(), 403);
        abort_if($user->is($request->user()), 422, 'You cannot delete your own account here.');
        $user->delete();
        Activity::record('Removed user '.$user->email, 'Security');

        return back()->with('success', 'User removed');
    }
}
