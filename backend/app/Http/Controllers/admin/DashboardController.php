<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request): \Illuminate\Http\JsonResponse
    {
        // ── User counts by role ───────────────────────────────────────────────
        $totalStudents = User::where('role', 'student')->count();
        $totalTeachers = User::where('role', 'teacher')->count();

        // ── Courses ───────────────────────────────────────────────────────────
        $totalCourses    = Course::count();
        $activeCourses   = Course::where('status', 1)->count();
        $pendingCourses  = Course::where('status', 0)->count();

        // ── Enrollments ───────────────────────────────────────────────────────
        $totalEnrollments = Enrollment::count();

        // ── Revenue: use orders table (paid orders) ───────────────────────────
        $totalRevenue = 0;
        if (\Illuminate\Support\Facades\Schema::hasTable('orders')) {
            $totalRevenue = Order::where('status', 'paid')->sum('amount');
        } else {
            // Fallback if orders table doesn't exist yet
            $totalRevenue = Enrollment::join('courses', 'enrollments.course_id', '=', 'courses.id')
                                       ->sum('courses.price');
        }

        // ── Pending reviews ───────────────────────────────────────────────────
        $pendingReviews = Review::where('status', 0)->count();

        // ── Weekly enrollments (last 7 days) ──────────────────────────────────
        $weeklyEnrollments = Enrollment::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('COUNT(*) as count')
        )
            ->where('created_at', '>=', now()->subDays(6))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // ── Monthly revenue (last 6 months) ───────────────────────────────────
        $monthlyRevenue = [];
        if (\Illuminate\Support\Facades\Schema::hasTable('orders')) {
            $monthlyRevenue = Order::where('status', 'paid')
                ->select(
                    DB::raw("DATE_FORMAT(created_at,'%Y-%m') as month"),
                    DB::raw('SUM(amount) as total')
                )
                ->where('created_at', '>=', now()->subMonths(5)->startOfMonth())
                ->groupBy('month')
                ->orderBy('month')
                ->get();
        }

        // ── Top 5 courses by enrollment ───────────────────────────────────────
        $topCourses = Course::withCount('enrollments')
            ->with('user:id,name')
            ->orderByDesc('enrollments_count')
            ->take(5)
            ->get(['id', 'title', 'price', 'status', 'user_id']);

        // ── Recent students ───────────────────────────────────────────────────
        $recentStudents = User::where('role', 'student')
            ->latest()
            ->take(5)
            ->get(['id', 'name', 'email', 'created_at', 'status']);

        // ── Recent teachers ───────────────────────────────────────────────────
        $recentTeachers = User::where('role', 'teacher')
            ->withCount('courses as courses_count')
            ->latest()
            ->take(5)
            ->get(['id', 'name', 'email', 'created_at', 'status']);

        // ── Recent orders ─────────────────────────────────────────────────────
        $recentOrders = [];
        if (\Illuminate\Support\Facades\Schema::hasTable('orders')) {
            $recentOrders = Order::with(['user:id,name,email', 'course:id,title'])
                ->where('status', 'paid')
                ->latest()
                ->take(5)
                ->get();
        }

        return response()->json([
            'status' => 200,
            'data'   => [
                'total_students'     => $totalStudents,
                'total_teachers'     => $totalTeachers,
                'total_courses'      => $totalCourses,
                'active_courses'     => $activeCourses,
                'pending_courses'    => $pendingCourses,
                'total_enrollments'  => $totalEnrollments,
                'total_revenue'      => round($totalRevenue, 2),
                'pending_reviews'    => $pendingReviews,
                'weekly_enrollments' => $weeklyEnrollments,
                'monthly_revenue'    => $monthlyRevenue,
                'top_courses'        => $topCourses,
                'recent_students'    => $recentStudents,
                'recent_teachers'    => $recentTeachers,
                'recent_orders'      => $recentOrders,
            ],
        ]);
    }
}
