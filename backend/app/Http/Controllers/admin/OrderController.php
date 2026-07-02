<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $query = Order::with(['user:id,name,email', 'course:id,title'])
                      ->latest();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('method') && $request->method !== 'all') {
            $query->where('payment_method', $request->method);
        }

        if ($request->filled('search')) {
            $q = $request->search;
            $query->whereHas('user', fn($b) =>
                $b->where('name', 'like', "%{$q}%")
                  ->orWhere('email', 'like', "%{$q}%")
            );
        }

        $orders = $query->paginate(15);

        // Summary totals for the filter in view
        $summary = [
            'total'   => Order::count(),
            'paid'    => Order::where('status', 'paid')->count(),
            'pending' => Order::where('status', 'pending')->count(),
            'failed'  => Order::where('status', 'failed')->count(),
            'revenue' => round(Order::where('status', 'paid')->sum('amount'), 2),
        ];

        return response()->json(['status' => 200, 'data' => $orders, 'summary' => $summary]);
    }

    /** Refund / mark as refunded */
    public function refund(int $id): \Illuminate\Http\JsonResponse
    {
        $order = Order::find($id);
        if (!$order) {
            return response()->json(['status' => 404, 'message' => 'Order not found'], 404);
        }

        $order->status = 'refunded';
        $order->save();

        return response()->json(['status' => 200, 'message' => 'Order marked as refunded.', 'data' => $order]);
    }
}
