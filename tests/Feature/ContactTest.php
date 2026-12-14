<?php

use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

function enquiry(array $overrides = []): array
{
    return array_merge([
        'service' => 'SEO',
        'budget' => '$1k – $5k',
        'timeline' => '1–3 months',
        'name' => 'Ada Client',
        'email' => 'ada@example.com',
        'website' => 'https://example.com',
        'message' => 'We need better local search visibility for our clinic.',
        'fax_number' => '',
    ], $overrides);
}

test('guests can view the contact page and see no dashboard references', function () {
    $response = $this->get('/contact');

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Contact')
        ->has('options.services', 8)
        ->where('preselectedService', null));

    expect($response->getContent())
        ->not->toContain('Studio')
        ->not->toContain('Dashboard')
        ->not->toContain('dashboard')
        ->not->toContain('admin');
});

test('a service slug in the query preselects that service', function () {
    $this->get('/contact?service=website-design')
        ->assertInertia(fn (Assert $page) => $page->where('preselectedService', 'Website'));

    $this->get('/contact?service=nope')
        ->assertInertia(fn (Assert $page) => $page->where('preselectedService', null));
});

test('a valid enquiry is stored and emailed to the owner', function () {
    Mail::fake();

    $this->from('/contact')->post('/contact', enquiry())
        ->assertRedirect('/contact')
        ->assertSessionHasNoErrors();

    $inquiry = Inquiry::sole();
    expect($inquiry->service)->toBe('SEO')
        ->and($inquiry->email)->toBe('ada@example.com')
        ->and($inquiry->status)->toBe('new')
        ->and($inquiry->read_at)->toBeNull();

    Mail::assertSent(InquiryReceived::class, fn ($mail) => $mail->hasTo(config('site.owner_email'))
        && $mail->hasReplyTo('ada@example.com'));
});

test('invalid enquiries are rejected with the form messages', function () {
    Mail::fake();

    $this->from('/contact')->post('/contact', enquiry([
        'service' => 'Skywriting', 'budget' => '', 'name' => '', 'email' => 'nope', 'message' => 'too short',
    ]))->assertSessionHasErrors([
        'service' => 'Please choose what you need to continue.',
        'budget' => 'Please choose a budget and a timeline.',
        'name' => 'Please enter your name.',
        'email' => 'Please enter a valid email.',
        'message' => 'A sentence or two (20+ characters) helps.',
    ]);

    expect(Inquiry::count())->toBe(0);
    Mail::assertNothingSent();
});

test('a filled honeypot is silently dropped', function () {
    Mail::fake();

    $this->from('/contact')->post('/contact', enquiry(['fax_number' => '555-0100']))
        ->assertRedirect('/contact')
        ->assertSessionHasNoErrors();

    expect(Inquiry::count())->toBe(0);
    Mail::assertNothingSent();
});

test('an enquiry is kept even when the notification email fails', function () {
    Mail::shouldReceive('to')->andThrow(new RuntimeException('smtp down'));

    $this->from('/contact')->post('/contact', enquiry())->assertSessionHasNoErrors();

    expect(Inquiry::count())->toBe(1);
});

test('the contact form is limited to three submissions a minute', function () {
    Mail::fake();

    foreach (range(1, 3) as $i) {
        $this->from('/contact')->post('/contact', enquiry())->assertSessionHasNoErrors();
    }

    $this->from('/contact')->post('/contact', enquiry())
        ->assertRedirect('/contact')
        ->assertSessionHasErrors('form');

    expect(Inquiry::count())->toBe(3);
});

test('guests are sent to login from the dashboard and registration is closed', function () {
    $this->get('/admin')->assertRedirect('/login');
    $this->get('/register')->assertNotFound();
    expect($this->post('/register')->status())->toBeIn([404, 405]);
});

test('a logged-in owner reaches the dashboard after login', function () {
    $user = User::factory()->create();

    $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect('/admin');
    $this->get('/admin')->assertOk();
});
