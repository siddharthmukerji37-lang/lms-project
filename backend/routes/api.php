<?php

use App\Http\Controllers\admin\CourseController as AdminCourseController;
use App\Http\Controllers\admin\DashboardController;
use App\Http\Controllers\admin\EnrollmentController as AdminEnrollmentController;
use App\Http\Controllers\admin\MetaController;
use App\Http\Controllers\admin\OrderController;
use App\Http\Controllers\admin\ReviewController as AdminReviewController;
use App\Http\Controllers\admin\UserController as AdminUserController;
use App\Http\Controllers\front\AccountController;
use App\Http\Controllers\front\ChapterController;
use App\Http\Controllers\front\CourseController;
use App\Http\Controllers\front\GoogleAuthController;
use App\Http\Controllers\front\HomeController;
use App\Http\Controllers\front\LessonController;
use App\Http\Controllers\front\OutcomeController;
use App\Http\Controllers\front\RequirementController;
use App\Http\Controllers\payment\PaymentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ─── Public ───────────────────────────────────────────────────────────────────
Route::middleware(['throttle:10,1'])->group(function () {
    Route::post('/register', [AccountController::class, 'register']);
    Route::post('/login',    [AccountController::class, 'autheticate']);
});

Route::get('/fetch-categories',       [HomeController::class, 'fetchCategories']);
Route::get('/fetch-featured-courses', [HomeController::class, 'fetchFeaturedCourses']);
Route::get('/fetch-courses',          [HomeController::class, 'courses']);
Route::get('/fetch-levels',           [HomeController::class, 'fetchLevels']);
Route::get('/fetch-languages',        [HomeController::class, 'fetchLanguages']);
Route::get('/fetch-course/{id}',      [HomeController::class, 'course']);
Route::get('/payment/zip/callback',   [PaymentController::class, 'zipCallback']);

// ─── Google OAuth ─────────────────────────────────────────────────────────────
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback']);

// ─── Authenticated (any role) ──────────────────────────────────────────────────
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/user',              fn(Request $r) => $r->user());
    Route::get('/fetch-user',        [AccountController::class, 'fetchUser']);
    Route::post('/update-user',      [AccountController::class, 'updateUser']);
    Route::post('/update-password',  [AccountController::class, 'updatePassword']);

    Route::get('/enrollments',       [AccountController::class, 'enrollments']);
    Route::get('/enroll/{id}',       [AccountController::class, 'course']);
    Route::post('/save-activity',    [AccountController::class, 'saveUserActivity']);
    Route::post('/mark-as-complete', [AccountController::class, 'markAsComplete']);
    Route::post('/leave-rating',     [AccountController::class, 'saveRating']);

    Route::post('/payment/stripe/intent',  [PaymentController::class, 'createStripeIntent']);
    Route::post('/payment/stripe/confirm', [PaymentController::class, 'confirmStripePayment']);
    Route::post('/payment/zip/create',     [PaymentController::class, 'createZipOrder']);
    Route::post('/payment/enroll-free',    [PaymentController::class, 'enrollFree']);
});

// ─── Teacher + Admin only ──────────────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'teacher'])->group(function () {
    Route::get('/my-courses',                 [AccountController::class, 'courses']);
    Route::post('/courses',                   [CourseController::class, 'store']);
    Route::get('/courses/meta-data',          [CourseController::class, 'MetaData']);
    Route::get('/courses/{id}',               [CourseController::class, 'show']);
    Route::put('/courses/{id}',               [CourseController::class, 'update']);
    Route::post('/save-course-image/{id}',    [CourseController::class, 'saveCourseImage']);
    Route::post('/change-course-status/{id}', [CourseController::class, 'changeStatus']);
    Route::delete('/courses/{id}',            [CourseController::class, 'destroy']);

    Route::get('/outcomes',             [OutcomeController::class, 'index']);
    Route::post('/outcomes',            [OutcomeController::class, 'store']);
    Route::put('/outcomes/{id}',        [OutcomeController::class, 'update']);
    Route::delete('/outcomes/{id}',     [OutcomeController::class, 'destroy']);
    Route::post('/sort-outcomes',       [OutcomeController::class, 'sortOutcomes']);

    Route::get('/requirements',         [RequirementController::class, 'index']);
    Route::post('/requirements',        [RequirementController::class, 'store']);
    Route::put('/requirements/{id}',    [RequirementController::class, 'update']);
    Route::delete('/requirements/{id}', [RequirementController::class, 'destroy']);
    Route::post('/sort-requirements',   [RequirementController::class, 'sortRequirements']);

    Route::get('/chapters',             [ChapterController::class, 'index']);
    Route::post('/chapters',            [ChapterController::class, 'store']);
    Route::put('/chapters/{id}',        [ChapterController::class, 'update']);
    Route::delete('/chapters/{id}',     [ChapterController::class, 'destroy']);
    Route::post('/sort-chapters',       [ChapterController::class, 'sortChapters']);

    Route::post('/lessons',                 [LessonController::class, 'store']);
    Route::get('/lessons/{id}',             [LessonController::class, 'show']);
    Route::put('/lessons/{id}',             [LessonController::class, 'update']);
    Route::delete('/lessons/{id}',          [LessonController::class, 'destroy']);
    Route::post('/save-lesson-video/{id}',  [LessonController::class, 'saveVideo']);
    Route::post('/sort-lessons',            [LessonController::class, 'sortLessons']);
});

// ─── Admin only ────────────────────────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // Dashboard
    Route::get('/stats', [DashboardController::class, 'stats']);

    // Users — now supports ?role=student|teacher filter + changeRole
    Route::get('/users',                         [AdminUserController::class, 'index']);
    Route::get('/users/{id}',                    [AdminUserController::class, 'show']);
    Route::patch('/users/{id}/toggle-status',    [AdminUserController::class, 'toggleStatus']);
    Route::patch('/users/{id}/change-role',      [AdminUserController::class, 'changeRole']);
    Route::delete('/users/{id}',                 [AdminUserController::class, 'destroy']);

    // Courses
    Route::get('/courses',                        [AdminCourseController::class, 'index']);
    Route::get('/courses/{id}',                   [AdminCourseController::class, 'show']);
    Route::patch('/courses/{id}/status',          [AdminCourseController::class, 'changeStatus']);
    Route::patch('/courses/{id}/toggle-featured', [AdminCourseController::class, 'toggleFeatured']);
    Route::delete('/courses/{id}',                [AdminCourseController::class, 'destroy']);

    // Enrollments
    Route::get('/enrollments',         [AdminEnrollmentController::class, 'index']);
    Route::delete('/enrollments/{id}', [AdminEnrollmentController::class, 'destroy']);

    // Orders (payments)
    Route::get('/orders',              [OrderController::class, 'index']);
    Route::patch('/orders/{id}/refund',[OrderController::class, 'refund']);

    // Reviews
    Route::get('/reviews',                [AdminReviewController::class, 'index']);
    Route::patch('/reviews/{id}/approve', [AdminReviewController::class, 'approve']);
    Route::patch('/reviews/{id}/reject',  [AdminReviewController::class, 'reject']);
    Route::delete('/reviews/{id}',        [AdminReviewController::class, 'destroy']);

    // Categories
    Route::get('/categories',                      [MetaController::class, 'categories']);
    Route::post('/categories',                     [MetaController::class, 'storeCategory']);
    Route::put('/categories/{id}',                 [MetaController::class, 'updateCategory']);
    Route::patch('/categories/{id}/toggle-status', [MetaController::class, 'toggleCategoryStatus']);
    Route::delete('/categories/{id}',              [MetaController::class, 'destroyCategory']);

    // Levels
    Route::get('/levels',                      [MetaController::class, 'levels']);
    Route::post('/levels',                     [MetaController::class, 'storeLevel']);
    Route::put('/levels/{id}',                 [MetaController::class, 'updateLevel']);
    Route::patch('/levels/{id}/toggle-status', [MetaController::class, 'toggleLevelStatus']);
    Route::delete('/levels/{id}',              [MetaController::class, 'destroyLevel']);

    // Languages
    Route::get('/languages',                      [MetaController::class, 'languages']);
    Route::post('/languages',                     [MetaController::class, 'storeLanguage']);
    Route::put('/languages/{id}',                 [MetaController::class, 'updateLanguage']);
    Route::patch('/languages/{id}/toggle-status', [MetaController::class, 'toggleLanguageStatus']);
    Route::delete('/languages/{id}',              [MetaController::class, 'destroyLanguage']);
});
