<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class TeacherMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['status' => 401, 'message' => 'Unauthenticated.'], 401);
        }

        if (!in_array($user->role, ['teacher', 'admin'])) {
            return response()->json([
                'status'  => 403,
                'message' => 'Only teachers can perform this action.',
            ], 403);
        }

        if ($user->status == 0) {
            return response()->json(['status' => 403, 'message' => 'Your account has been suspended.'], 403);
        }

        return $next($request);
    }
}
