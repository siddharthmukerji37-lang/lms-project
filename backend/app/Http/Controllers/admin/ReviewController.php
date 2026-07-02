<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /** All reviews paginated, filterable by status */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $query = Review::with(['user:id,name,email', 'course:id,title'])
            ->latest();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $q = $request->search;
            $query->whereHas('user', fn($b) =>
                $b->where('name', 'like', "%{$q}%")
            )->orWhereHas('course', fn($b) =>
                $b->where('title', 'like', "%{$q}%")
            );
        }

        $data = $query->paginate(15);

        return response()->json(['status' => 200, 'data' => $data]);
    }

    /** Approve a review (set status = 1) */
    public function approve(int $id): \Illuminate\Http\JsonResponse
    {
        $review = Review::find($id);
        if (!$review) {
            return response()->json(['status' => 404, 'message' => 'Review not found'], 404);
        }
        $review->status = 1;
        $review->save();

        return response()->json(['status' => 200, 'message' => 'Review approved.', 'data' => $review]);
    }

    /** Reject / unapprove a review (set status = 0) */
    public function reject(int $id): \Illuminate\Http\JsonResponse
    {
        $review = Review::find($id);
        if (!$review) {
            return response()->json(['status' => 404, 'message' => 'Review not found'], 404);
        }
        $review->status = 0;
        $review->save();

        return response()->json(['status' => 200, 'message' => 'Review rejected.', 'data' => $review]);
    }

    /** Hard-delete a review */
    public function destroy(int $id): \Illuminate\Http\JsonResponse
    {
        $review = Review::find($id);
        if (!$review) {
            return response()->json(['status' => 404, 'message' => 'Review not found'], 404);
        }
        $review->delete();

        return response()->json(['status' => 200, 'message' => 'Review deleted.']);
    }
}
