<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     * Ensures only users with role='admin' can access admin routes.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'status'  => 401,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        if ($user->role !== 'admin') {
            return response()->json([
                'status'  => 403,
                'message' => 'Forbidden. Admin access only.',
            ], 403);
        }

        if ($user->status == 0) {
            return response()->json([
                'status'  => 403,
                'message' => 'Your account has been suspended.',
            ], 403);
        }

        return $next($request);
    }
}
