<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\Review;
use Illuminate\Http\Request;

class EnrollmentController extends Controller
{
    /** Paginated enrollments with user + course details */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $query = Enrollment::with([
            'user:id,name,email',
            'course:id,title,price',
        ])->latest();

        if ($request->filled('search')) {
            $q = $request->search;
            $query->whereHas('user', fn ($b) => $b->where('name', 'like', "%{$q}%")
                ->orWhere('email', 'like', "%{$q}%"));
        }

        $data = $query->paginate(15);

        return response()->json(['status' => 200, 'data' => $data]);
    }

    /** Delete a single enrollment */
    public function destroy(int $id): \Illuminate\Http\JsonResponse
    {
        $enrollment = Enrollment::find($id);

        if (!$enrollment) {
            return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        }

        $enrollment->delete();

        return response()->json(['status' => 200, 'message' => 'Enrollment removed.']);
    }
}

