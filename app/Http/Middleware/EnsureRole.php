<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Dashboard access control. `role:owner,editor,viewer` lists who may enter; on top of that,
 * viewers are read-only everywhere: any non-GET request from a viewer is refused.
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        abort_unless($user && in_array($user->role, $roles ?: ['owner', 'editor', 'viewer'], true), 403);
        abort_if(! $request->isMethodSafe() && ! $user->canEdit(), 403, 'Viewers have read-only access.');

        $response = $next($request);
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');

        return $response;
    }
}
