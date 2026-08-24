<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Chapter;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AccountController extends Controller
{
    /**
     * Register — accepts role: 'student' | 'teacher'
     * Admin role can never be set via public registration.
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|min:3',
            'email'    => 'required|email|unique:users',
            'password' => ['required', 'min:6', 'regex:/^(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$/'],
            'role'     => 'nullable|in:student,teacher',
        ], [
            'password.regex' => 'Password must contain at least 1 number and 1 special character.',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 400, 'error' => $validator->errors()], 400);
        }

        $user           = new User();
        $user->name     = $request->name;
        $user->email    = $request->email;
        $user->password = Hash::make($request->password);
        $user->role     = in_array($request->role, ['student','teacher']) ? $request->role : 'student';
        $user->status   = 1;
        $user->save();

        return response()->json(['status' => 200, 'message' => 'Account created successfully.'], 200);
    }

    public function autheticate(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 400, 'error' => $validator->errors()], 400);
        }

        if (Auth::attempt(['email' => $request->email, 'password' => $request->password])) {
            $user = User::find(Auth::user()->id);

            if ($user->status == 0) {
                Auth::logout();
                return response()->json([
                    'status'  => 403,
                    'message' => 'Your account has been suspended. Please contact support.',
                ], 403);
            }

            $token = $user->createToken('token')->plainTextToken;

            return response()->json([
                'status' => 200,
                'token'  => $token,
                'name'   => $user->name,
                'email'  => $user->email,
                'role'   => $user->role,   // 'student' | 'teacher' | 'admin'
                'id'     => $user->id,
            ], 200);
        }

        return response()->json(['status' => 401, 'message' => 'Email or password is incorrect.'], 401);
    }

    /** Teacher's own courses */
    public function courses(Request $request)
    {
        $user = $request->user();

        // Only teachers have "my courses" (courses they created)
        if ($user->role !== 'teacher' && $user->role !== 'admin') {
            return response()->json(['status' => 403, 'message' => 'Only teachers can access this.'], 403);
        }

        $courses = Course::where('user_id', $user->id)
            ->withCount('reviews')
            ->withSum('reviews', 'rating')
            ->withCount('enrollments')
            ->with('level')
            ->get();

        $courses->map(function ($course) {
            $course->rating = $course->reviews_count > 0
                ? number_format($course->reviews_sum_rating / $course->reviews_count, 1)
                : '0.0';
        });

        return response()->json(['status' => 200, 'courses' => $courses], 200);
    }

    /** Student's enrolled courses */
    public function enrollments(Request $request)
    {
        $enrollments = Enrollment::where('user_id', $request->user()->id)
            ->with([
                'course' => function ($query) {
                    $query->withCount('reviews');
                    $query->withSum('reviews', 'rating');
                    $query->withCount('enrollments');
                },
                'course.level',
                'course.user:id,name',
                'course.chapters' => function ($query) {
                    $query->withCount(['lessons' => fn($q) => $q->where('status', 1)->whereNotNull('video')]);
                },
            ])
            ->get();

        $userId = $request->user()->id;

        $enrollments->map(function ($enrollment) use ($userId) {
            $enrollment->course->rating = $enrollment->course->reviews_count > 0
                ? number_format($enrollment->course->reviews_sum_rating / $enrollment->course->reviews_count, 1)
                : '0.0';

            $totalLessons = $enrollment->course->chapters->sum('lessons_count');

            $completedLessonsCount = Activity::where([
                'user_id'     => $userId,
                'course_id'   => $enrollment->course_id,
                'is_completed'=> 'yes',
            ])->count();

            $enrollment->progress = $totalLessons > 0
                ? round(($completedLessonsCount / $totalLessons) * 100)
                : 0;
        });

        return response()->json(['status' => 200, 'data' => $enrollments], 200);
    }

    public function course($id, Request $request)
    {
        $count = Enrollment::where(['user_id' => $request->user()->id, 'course_id' => $id])->count();

        if ($count == 0) {
            return response()->json(['status' => 404, 'message' => 'You are not enrolled in this course.'], 404);
        }

        $course = Course::where('id', $id)
            ->withCount('chapters')
            ->with([
                'level', 'language', 'category',
                'chapters' => function ($query) {
                    $query->withCount(['lessons' => fn($q) => $q->where('status', 1)->whereNotNull('video')]);
                    $query->withSum(['lessons' => fn($q) => $q->where('status', 1)->whereNotNull('video')], 'duration');
                },
                'chapters.lessons' => fn($q) => $q->where('status', 1)->whereNotNull('video'),
            ])
            ->first();

        $totalLessons  = $course->chapters->sum('lessons_count');
        $activityCount = Activity::where(['user_id' => $request->user()->id, 'course_id' => $id])->count();

        if ($activityCount == 0) {
            $chapter = Chapter::where('course_id', $id)->orderBy('sort_order', 'ASC')->first();
            if (!$chapter) {
                return response()->json(['status' => 404, 'message' => 'This course has no chapters yet.'], 404);
            }
            $lesson = Lesson::where('chapter_id', $chapter->id)->where('status', 1)->whereNotNull('video')->orderBy('sort_order', 'ASC')->first();
            if (!$lesson) {
                return response()->json(['status' => 404, 'message' => 'No available lessons yet.'], 404);
            }
            $activity             = new Activity();
            $activity->course_id  = $id;
            $activity->user_id    = $request->user()->id;
            $activity->chapter_id = $chapter->id;
            $activity->lesson_id  = $lesson->id;
            $activity->is_last_watched = 'yes';
            $activity->save();
            $activeLesson = $lesson;
        } else {
            $activity     = Activity::where(['user_id' => $request->user()->id, 'course_id' => $id, 'is_last_watched' => 'yes'])->first();
            $activeLesson = Lesson::find($activity->lesson_id);
        }

        $completedLessons      = Activity::where(['user_id' => $request->user()->id, 'course_id' => $id, 'is_completed' => 'yes'])->pluck('lesson_id')->toArray();
        $completedLessonsCount = count($completedLessons);
        $progress              = $totalLessons > 0 ? round(($completedLessonsCount / $totalLessons) * 100) : 0;

        return response()->json([
            'status'           => 200,
            'data'             => $course,
            'activeLesson'     => $activeLesson,
            'progress'         => $progress,
            'completedLessons' => $completedLessons,
        ], 200);
    }

    public function saveUserActivity(Request $request)
    {
        Activity::where(['user_id' => $request->user()->id, 'course_id' => $request->course_id])->update(['is_last_watched' => 'no']);
        Activity::updateOrInsert(
            ['user_id' => $request->user()->id, 'course_id' => $request->course_id, 'lesson_id' => $request->lesson_id, 'chapter_id' => $request->chapter_id],
            ['is_last_watched' => 'yes']
        );
        return response()->json(['status' => 200, 'message' => 'Activity saved.']);
    }

    public function markAsComplete(Request $request)
    {
        Activity::where([
            'user_id'    => $request->user()->id,
            'course_id'  => $request->course_id,
            'lesson_id'  => $request->lesson_id,
            'chapter_id' => $request->chapter_id,
        ])->update(['is_completed' => 'yes']);

        $completedLessons = Activity::where(['user_id' => $request->user()->id, 'course_id' => $request->course_id, 'is_completed' => 'yes'])->pluck('lesson_id')->toArray();

        $course       = Course::where('id', $request->course_id)
            ->with(['chapters' => function ($q) {
                $q->withCount(['lessons' => fn($q2) => $q2->where('status', 1)->whereNotNull('video')]);
            }])->first();
        $totalLessons = $course->chapters->sum('lessons_count');
        $progress     = $totalLessons > 0 ? round((count($completedLessons) / $totalLessons) * 100) : 0;

        return response()->json([
            'status'           => 200,
            'completedLessons' => $completedLessons,
            'progress'         => $progress,
        ]);
    }

    public function saveRating(Request $request)
    {
        $course = Course::find($request->course_id);
        if (!$course) {
            return response()->json(['status' => 404, 'message' => 'Course not found.'], 404);
        }

        $exists = Review::where('course_id', $request->course_id)->where('user_id', $request->user()->id)->exists();
        if ($exists) {
            return response()->json(['status' => 200, 'message' => 'You already rated this course.'], 200);
        }

        Review::create([
            'comment'   => $request->comment,
            'rating'    => $request->rating,
            'user_id'   => $request->user()->id,
            'course_id' => $request->course_id,
            'status'    => 0, // pending admin approval
        ]);

        return response()->json(['status' => 200, 'message' => 'Thank you for your feedback! It will appear after review.'], 200);
    }

    public function fetchUser(Request $request)
    {
        return response()->json(['status' => 200, 'data' => $request->user()], 200);
    }

    public function updateUser(Request $request)
    {
        $user      = User::find($request->user()->id);
        $validator = Validator::make($request->all(), [
            'name'  => 'required',
            'email' => 'required|email|unique:users,email,' . $request->user()->id . ',id',
        ]);
        if ($validator->fails()) {
            return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
        }
        $user->name  = $request->name;
        $user->email = $request->email;
        $user->save();
        return response()->json(['status' => 200, 'message' => 'Profile updated.'], 200);
    }

    public function updatePassword(Request $request)
    {
        $user      = User::find($request->user()->id); // fixed: lowercase user()
        $validator = Validator::make($request->all(), [
            'old_password' => 'required',
            'new_password' => ['required', 'min:6', 'regex:/^(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$/'],
        ], [
            'new_password.regex' => 'Password must contain at least 1 number and 1 special character.',
        ]);
        if ($validator->fails()) {
            return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
        }
        if (!Hash::check($request->old_password, $user->password)) {
            return response()->json(['status' => 400, 'errors' => ['old_password' => ['Old password is incorrect.']]], 400);
        }
        $user->password = Hash::make($request->new_password);
        $user->save();
        return response()->json(['status' => 200, 'message' => 'Password changed successfully.'], 200);
    }
}
