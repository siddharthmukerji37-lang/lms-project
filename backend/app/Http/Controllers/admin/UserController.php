<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * List users — filterable by role: student | teacher | all
     */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        // Default to non-admin users; allow filtering by student or teacher
        $query = User::whereIn('role', ['student', 'teacher']);

        if ($request->filled('role') && in_array($request->role, ['student', 'teacher'])) {
            $query->where('role', $request->role);
        }

        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(function ($b) use ($q) {
                $b->where('name', 'like', "%{$q}%")
                  ->orWhere('email', 'like', "%{$q}%");
            });
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $users = $query->withCount('enrollments')
                       ->withCount(['courses as courses_count'])
                       ->latest()
                       ->paginate(15);

        return response()->json(['status' => 200, 'data' => $users]);
    }

    /** Show single user with enrollments */
    public function show(int $id): \Illuminate\Http\JsonResponse
    {
        $user = User::whereIn('role', ['student', 'teacher'])
                    ->with(['enrollments.course'])
                    ->withCount('enrollments')
                    ->withCount('courses as courses_count')
                    ->find($id);

        if (!$user) {
            return response()->json(['status' => 404, 'message' => 'User not found'], 404);
        }

        return response()->json(['status' => 200, 'data' => $user]);
    }

    /** Toggle active / blocked */
    public function toggleStatus(int $id): \Illuminate\Http\JsonResponse
    {
        $user = User::whereIn('role', ['student', 'teacher'])->find($id);

        if (!$user) {
            return response()->json(['status' => 404, 'message' => 'User not found'], 404);
        }

        $user->status = $user->status == 1 ? 0 : 1;
        $user->save();

        return response()->json([
            'status'  => 200,
            'message' => 'User ' . ($user->status == 1 ? 'activated' : 'blocked') . ' successfully.',
            'data'    => $user,
        ]);
    }

    /** Hard-delete user */
    public function destroy(int $id): \Illuminate\Http\JsonResponse
    {
        $user = User::whereIn('role', ['student', 'teacher'])->find($id);

        if (!$user) {
            return response()->json(['status' => 404, 'message' => 'User not found'], 404);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['status' => 200, 'message' => 'User deleted successfully.']);
    }

    /**
     * Change a teacher → student or student → teacher
     */
    public function changeRole(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $user = User::whereIn('role', ['student', 'teacher'])->find($id);

        if (!$user) {
            return response()->json(['status' => 404, 'message' => 'User not found'], 404);
        }

        $request->validate(['role' => 'required|in:student,teacher']);

        $user->role = $request->role;
        $user->save();

        return response()->json([
            'status'  => 200,
            'message' => "User role changed to {$user->role}.",
            'data'    => $user,
        ]);
    }
}
