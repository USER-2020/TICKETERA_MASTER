<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOrganizationModuleEnabled
{
    public function handle(Request $request, Closure $next, string $module): Response
    {
        $organization = $request->user()?->organization()->first();

        abort_unless($organization && $organization->hasModule($module), 403);

        return $next($request);
    }
}
