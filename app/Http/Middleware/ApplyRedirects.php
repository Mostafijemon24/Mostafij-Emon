<?php

namespace App\Http\Middleware;

use App\Models\Redirect;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

/** Applies the dashboard's redirect rules (301/302/410) to public GET requests before routing. */
class ApplyRedirects
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethod('GET') && ! $request->is('admin', 'admin/*', 'build/*', 'images/*')) {
            $rules = Cache::rememberForever('redirects', fn () => Redirect::where('active', true)->get(['id', 'from_path', 'to_path', 'code'])->keyBy('from_path')->toArray());
            $path = '/'.trim($request->path(), '/');
            if ($rule = $rules[$path] ?? null) {
                Redirect::whereKey($rule['id'])->increment('hits');
                if ((int) $rule['code'] === 410 || empty($rule['to_path'])) {
                    abort(410);
                }

                return redirect($rule['to_path'], (int) $rule['code']);
            }
        }

        return $next($request);
    }
}
