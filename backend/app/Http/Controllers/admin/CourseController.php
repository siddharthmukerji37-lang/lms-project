<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    /** List all courses (paginated, searchable, filterable by status) */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $query = Course::with(['user:id,name,email', 'category:id,name', 'level:id,name'])
                       ->withCount('enrollments')
                       ->withCount('reviews');

        if ($request->filled('search')) {
            $q = $request->search;
            $query->where('title', 'like', "%{$q}%");
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        $courses = $query->latest()->paginate(15);

        return response()->json(['status' => 200, 'data' => $courses]);
    }

    /** Show full detail of one course */
    public function show(int $id): \Illuminate\Http\JsonResponse
    {
        $course = Course::with([
            'user:id,name,email',
            'category',
            'level',
            'language',
            'chapters.lessons',
            'reviews.user:id,name',
        ])
            ->withCount(['enrollments', 'reviews'])
            ->withSum('reviews', 'rating')
            ->find($id);

        if (!$course) {
            return response()->json(['status' => 404, 'message' => 'Course not found'], 404);
        }

        $course->avg_rating = $course->reviews_count > 0
            ? number_format($course->reviews_sum_rating / $course->reviews_count, 1)
            : '0.0';

        return response()->json(['status' => 200, 'data' => $course]);
    }

    /**
     * Admin approve / reject / unpublish a course.
     * status: 0 = draft/pending, 1 = active, 2 = rejected
     */
    public function changeStatus(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json(['status' => 404, 'message' => 'Course not found'], 404);
        }

        $request->validate(['status' => 'required|in:0,1,2']);

        $course->status = $request->status;
        $course->save();

        return response()->json([
            'status'  => 200,
            'message' => 'Course status updated.',
            'data'    => $course,
        ]);
    }

    /** Toggle is_featured */
    public function toggleFeatured(int $id): \Illuminate\Http\JsonResponse
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json(['status' => 404, 'message' => 'Course not found'], 404);
        }

        $course->is_featured = $course->is_featured === 'yes' ? 'no' : 'yes';
        $course->save();

        return response()->json([
            'status'  => 200,
            'message' => 'Featured status updated.',
            'data'    => $course,
        ]);
    }

    /** Admin hard-delete a course */
    public function destroy(int $id): \Illuminate\Http\JsonResponse
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json(['status' => 404, 'message' => 'Course not found'], 404);
        }

        $course->delete();

        return response()->json(['status' => 200, 'message' => 'Course deleted successfully.']);
    }
}
