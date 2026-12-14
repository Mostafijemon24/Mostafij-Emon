<?php

use App\Models\Activity;
use App\Models\Page;
use App\Models\User;

$modules = ['/admin', '/admin/inquiries', '/admin/pages', '/admin/content/articles', '/admin/content/projects', '/admin/media', '/admin/seo', '/admin/schema', '/admin/ai-search', '/admin/technical', '/admin/navigation', '/admin/settings', '/admin/integrations', '/admin/audit'];

test('guests are redirected to login from every dashboard module', function () use ($modules) {
    foreach ($modules as $url) {
        $this->get($url)->assertRedirect('/login');
    }
});

test('every dashboard module loads for each role and is noindex', function (string $role) use ($modules) {
    $user = User::factory()->create(['role' => $role]);
    foreach ($modules as $url) {
        $this->actingAs($user)->get($url)->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    }
})->with(['owner', 'editor', 'viewer']);

test('users without a dashboard role are refused', function () {
    $user = User::factory()->create(['role' => 'subscriber']);
    $this->actingAs($user)->get('/admin')->assertForbidden();
});

test('viewers cannot change anything', function () {
    $viewer = User::factory()->create(['role' => 'viewer']);
    $page = Page::first();

    $this->actingAs($viewer)->put('/admin/pages/'.$page->id, ['title' => 'X', 'status' => 'published'])->assertForbidden();
    $this->actingAs($viewer)->post('/admin/pages', ['title' => 'X', 'slug' => 'x', 'status' => 'draft'])->assertForbidden();
    $this->actingAs($viewer)->put('/admin/seo/'.$page->id, ['seo_title' => 'X'])->assertForbidden();
    $this->actingAs($viewer)->delete('/admin/content/articles/1')->assertForbidden();
    $this->actingAs($viewer)->put('/admin/settings', [])->assertForbidden();
    $this->actingAs($viewer)->post('/admin/technical/redirects', ['from_path' => '/a', 'to_path' => '/b', 'code' => 301])->assertForbidden();

    expect($page->fresh()->title)->toBe($page->title);
});

test('only the owner manages users, integrations and backups', function () {
    $editor = User::factory()->create(['role' => 'editor']);
    $this->actingAs($editor)->post('/admin/audit/users', ['name' => 'A', 'email' => 'a@example.com', 'role' => 'viewer', 'password' => 'Password123!'])->assertForbidden();
    $this->actingAs($editor)->get('/admin/audit/backup')->assertForbidden();
    $this->actingAs($editor)->put('/admin/integrations/1', ['value' => 'G-123'])->assertForbidden();

    $owner = User::factory()->create(['role' => 'owner']);
    $this->actingAs($owner)->post('/admin/audit/users', ['name' => 'A', 'email' => 'a@example.com', 'role' => 'viewer', 'password' => 'Password123!'])->assertRedirect();
    expect(User::where('email', 'a@example.com')->value('role'))->toBe('viewer');
    $this->actingAs($owner)->get('/admin/audit/backup')->assertOk()->assertDownload();
});

test('signing in is recorded in the activity log', function () {
    $user = User::factory()->create();
    $this->post('/login', ['email' => $user->email, 'password' => 'password']);
    expect(Activity::where('action', 'Signed in')->where('user_id', $user->id)->exists())->toBeTrue();
});
