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
        // Rate limiting for auth endpoints (brute-force protection: 5 attempts per minute)
        RateLimiter::for('auth', function (Request $request) {
            $key = $request->input('email')
                ? (string) $request->input('email').'|'.$request->ip()
                : (string) $request->ip();

            return Limit::perMinute(5)->by($key);
        });

        // General API rate limit (60 requests per minute)
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: (string) $request->ip());
        });
    }
}
