<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Contact form: 3 submissions a minute per visitor, reported as a form error rather than a 429 page.
        RateLimiter::for('contact', fn (Request $request) => Limit::perMinute(3)
            ->by($request->ip())
            ->response(fn () => back()->withErrors([
                'form' => 'Too many enquiries in a short time. Please wait a minute and try again.',
            ])));
    }
}
