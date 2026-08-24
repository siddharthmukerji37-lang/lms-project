<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Language;
use App\Models\Level;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function fetchCategories()
    {
        $categories = Category::orderBy('name', 'ASC')->where('status', 1)->get();
        return response()->json(['status' => 200, 'data' => $categories], 200);
    }

    public function fetchLevels()
    {
        $levels = Level::orderBy('created_at', 'ASC')->where('status', 1)->get();
        return response()->json(['status' => 200, 'data' => $levels], 200);
    }

    public function fetchLanguages()
    {
        $languages = Language::orderBy('name', 'ASC')->where('status', 1)->get();
        return response()->json(['status' => 200, 'data' => $languages], 200);
    }

    public function fetchFeaturedCourses()
    {
        $featurcourses = Course::orderBy('title', 'ASC')
            ->with('level')
            ->withCount('enrollments')
            ->withCount(['reviews' => fn($q) => $q->where('status', 1)])
            ->withSum(['reviews' => fn($q) => $q->where('status', 1)], 'rating')
            ->where('is_featured', 'yes')
            ->where('status', 1)
            ->get();

        $featurcourses->map(function ($featurcourse) {
            $featurcourse->rating = $featurcourse->reviews_count > 0
                ? number_format(($featurcourse->reviews_sum_rating / $featurcourse->reviews_count), 1)
                : "0.0";
        });

        return response()->json(['status' => 200, 'data' => $featurcourses], 200);
    }

    public function courses(Request $request)
    {
        $courses = Course::where('status', 1)
            ->withCount(['reviews' => fn($q) => $q->where('status', 1)])
            ->withSum(['reviews' => fn($q) => $q->where('status', 1)], 'rating')
            ->withCount('enrollments')
            ->with('level');

        if (!empty($request->keyword)) {
            $courses = $courses->where('title', 'like', '%' . $request->keyword . '%');
        }

        if (!empty($request->category)) {
            $categoryArr = explode(',', $request->category);
            if (!empty($categoryArr)) {
                $courses = $courses->whereIn('category_id', $categoryArr);
            }
        }

        if (!empty($request->level)) {
            $levelArr = explode(',', $request->level);
            if (!empty($levelArr)) {
                $courses = $courses->whereIn('level_id', $levelArr);
            }
        }

        if (!empty($request->language)) {
            $languageArr = explode(',', $request->language);
            if (!empty($languageArr)) {
                $courses = $courses->whereIn('language_id', $languageArr);
            }
        }

        if (!empty($request->sort)) {
            $sortArr = ['asc', 'desc'];
            if (in_array($request->sort, $sortArr)) {
                $courses = $courses->orderBy('created_at', $request->sort);
            } else {
                $courses = $courses->orderBy('created_at', 'DESC');
            }
        }

        $courses = $courses->get();

        $courses->map(function ($course) {
            $course->rating = $course->reviews_count > 0
                ? number_format(($course->reviews_sum_rating / $course->reviews_count), 1)
                : "0.0";
        });

        return response()->json(['status' => 200, 'data' => $courses], 200);
    }

    public function course(Request $request, $id)
    {
        $course = Course::where('id', $id)
            ->withCount('chapters')
            ->withCount(['reviews' => fn($q) => $q->where('status', 1)])
            ->withCount('enrollments')
            ->withSum(['reviews' => fn($q) => $q->where('status', 1)], 'rating')
            ->with([
                'level',
                'language',
                'requirements',
                'outcomes',
                'category',
                // ✅ FIXED: Only load approved reviews (status = 1) on the public page
                'reviews' => fn($q) => $q->where('status', 1)->latest(),
                'reviews.user',
                'chapters' => function ($query) {
                    $query->withCount(['lessons' => function ($q) {
                        $q->where('status', 1);
                        $q->whereNotNull('video');
                    }]);
                    $query->withSum(['lessons' => function ($q) {
                        $q->where('status', 1);
                        $q->whereNotNull('video');
                    }], 'duration');
                },
                'chapters.lessons' => function ($q) {
                    $q->where('status', 1);
                    $q->whereNotNull('video');
                }
            ])
            ->first();

        if ($course == null) {
            return response()->json(['status' => 404, 'message' => 'Course not found'], 404);
        }

        // Optional auth — resolve the logged-in user from the bearer token (if any)
        $user = null;
        if ($request->bearerToken()) {
            $user = auth('sanctum')->setRequest($request)->user();
        }

        // Enrolled users (and the course owner / admin) get full access
        $isEnrolled = false;
        if ($user) {
            if ($user->role === 'admin' || $course->user_id == $user->id) {
                $isEnrolled = true;
            } else {
                $isEnrolled = Enrollment::where([
                    'user_id'   => $user->id,
                    'course_id' => $course->id,
                ])->exists();
            }
        }

        // Not bought yet → only the introduction (free preview) video stays watchable.
        // Paid lessons keep their titles/durations but their video URLs are stripped.
        if (!$isEnrolled) {
            foreach ($course->chapters as $chapter) {
                foreach ($chapter->lessons as $lesson) {
                    if ($lesson->is_free_preview === 'yes') {
                        $lesson->is_locked = false;
                    } else {
                        $lesson->makeHidden(['video', 'video_url']); // strip video sources
                        $lesson->is_locked = true;
                    }
                }
            }
        }

        $totalDuration = $course->chapters->sum('lessons_sum_duration');
        $totalLessons  = $course->chapters->sum('lessons_count');

        $course->total_duration = $totalDuration;
        $course->total_lessons  = $totalLessons;
        $course->rating         = $course->reviews_count > 0
            ? number_format(($course->reviews_sum_rating / $course->reviews_count), 1)
            : "0.0";

        return response()->json([
            'status'      => 200,
            'data'        => $course,
            'is_enrolled' => $isEnrolled,
        ], 200);
    }

    public function enroll(Request $request)
    {
        $course = Course::find($request->course_id);

        if ($course == null) {
            return response()->json(['status' => 404, 'message' => 'Course not found'], 404);
        }

        $count = Enrollment::where([
            'user_id'   => $request->user()->id,
            'course_id' => $request->course_id,
        ])->count();

        if ($count > 0) {
            return response()->json(['status' => 409, 'message' => 'You are already enrolled'], 409);
        }

        $enrollment            = new Enrollment();
        $enrollment->user_id   = $request->user()->id;
        $enrollment->course_id = $request->course_id;
        $enrollment->save();

        return response()->json(['status' => 200, 'message' => 'You have successfully enrolled'], 200);
    }
}
