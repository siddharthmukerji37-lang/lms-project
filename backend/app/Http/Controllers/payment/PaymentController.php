<?php

namespace App\Http\Controllers\payment;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    // ─── STRIPE ───────────────────────────────────────────────────────────────

    /**
     * Create a Stripe PaymentIntent and return clientSecret to the frontend.
     * The frontend uses Stripe.js to confirm the payment.
     */
    public function createStripeIntent(Request $request)
    {
        $v = Validator::make($request->all(), [
            'course_id' => 'required|exists:courses,id',
        ]);
        if ($v->fails()) {
            return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        }

        $course = Course::find($request->course_id);
        $user   = $request->user();

        // Check not already enrolled
        if (Enrollment::where(['user_id' => $user->id, 'course_id' => $course->id])->exists()) {
            return response()->json(['status' => 409, 'message' => 'You are already enrolled in this course.'], 409);
        }

        try {
            \Stripe\Stripe::setApiKey(config('services.stripe.secret'));

            $intent = \Stripe\PaymentIntent::create([
                'amount'   => (int) ($course->price * 100), // cents
                'currency' => 'usd',
                'metadata' => [
                    'course_id' => $course->id,
                    'user_id'   => $user->id,
                ],
            ]);

            // Create pending order
            Order::create([
                'user_id'           => $user->id,
                'course_id'         => $course->id,
                'amount'            => $course->price,
                'currency'          => 'USD',
                'payment_method'    => 'stripe',
                'status'            => 'pending',
                'payment_intent_id' => $intent->id,
            ]);

            return response()->json([
                'status'        => 200,
                'client_secret' => $intent->client_secret,
                'amount'        => $course->price,
                'course'        => [
                    'id'    => $course->id,
                    'title' => $course->title,
                    'image' => $course->course_small_image,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['status' => 500, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Confirm Stripe payment after frontend confirms via Stripe.js.
     */
    public function confirmStripePayment(Request $request)
    {
        $v = Validator::make($request->all(), [
            'payment_intent_id' => 'required|string',
            'course_id'         => 'required|exists:courses,id',
        ]);
        if ($v->fails()) {
            return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        }

        try {
            \Stripe\Stripe::setApiKey(config('services.stripe.secret'));

            $intent = \Stripe\PaymentIntent::retrieve($request->payment_intent_id);

            if ($intent->status !== 'succeeded') {
                return response()->json(['status' => 400, 'message' => 'Payment not completed.'], 400);
            }

            $user = $request->user();

            // Update order
            $order = Order::where('payment_intent_id', $request->payment_intent_id)->first();
            if ($order) {
                $order->status = 'paid';
                $order->save();
            }

            // Enroll if not already enrolled
            if (!Enrollment::where(['user_id' => $user->id, 'course_id' => $request->course_id])->exists()) {
                Enrollment::create([
                    'user_id'   => $user->id,
                    'course_id' => $request->course_id,
                ]);
            }

            return response()->json(['status' => 200, 'message' => 'Payment successful! You are now enrolled.']);
        } catch (\Exception $e) {
            return response()->json(['status' => 500, 'message' => $e->getMessage()], 500);
        }
    }

    // ─── ZIP / ZIPPAY ─────────────────────────────────────────────────────────

    /**
     * Create a Zip (ZipPay / ZipMoney) order and return the redirect URL.
     * Zip works as a redirect-based flow: user is sent to Zip to approve,
     * then Zip redirects back to our /payment/zip/callback.
     */
    public function createZipOrder(Request $request)
{
    $v = Validator::make($request->all(), [
        'course_id' => 'required|exists:courses,id',
    ]);
    if ($v->fails()) {
        return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
    }

    // Check Zip is configured
    $zipApiKey = config('services.zip.api_key');
    if (empty($zipApiKey) || $zipApiKey === 'your_zip_key') {
        return response()->json([
            'status'  => 503,
            'message' => 'Zip Pay is not configured yet. Please use card payment.',
        ], 503);
    }

    $course = Course::find($request->course_id);
    $user   = $request->user();

    if (Enrollment::where(['user_id' => $user->id, 'course_id' => $course->id])->exists()) {
        return response()->json(['status' => 409, 'message' => 'You are already enrolled.'], 409);
    }

    try {
        $zipBaseUrl = config('services.zip.base_url', 'https://api.zip.co/v1');

        $payload = [
            'type'     => 'checkout',
            'config'   => [
                'redirect_uri' => url('/api/payment/zip/callback'),
            ],
            'order'    => [
                'reference' => 'course_' . $course->id . '_user_' . $user->id . '_' . time(),
                'amount'    => (float) $course->price,
                'currency'  => 'AUD',
                'items'     => [[
                    'name'     => $course->title,
                    'amount'   => (float) $course->price,
                    'quantity' => 1,
                    'type'     => 'sku',
                ]],
            ],
            'shopper'  => [
                'first_name' => explode(' ', $user->name)[0],
                'last_name'  => explode(' ', $user->name)[1] ?? 'User',
                'email'      => $user->email,
            ],
        ];

        $response = \Illuminate\Support\Facades\Http::withHeaders([
            'Authorization' => 'Bearer ' . $zipApiKey,
            'Content-Type'  => 'application/json',
            'Accept'        => 'application/json',
            'Zip-Version'   => '2021-08-25',
        ])->post("{$zipBaseUrl}/checkouts", $payload);

        $data = $response->json();

        if (!$response->successful()) {
            \Illuminate\Support\Facades\Log::error('Zip API error', ['response' => $data]);
            return response()->json([
                'status'  => 400,
                'message' => $data['message'] ?? $data['error'] ?? 'Zip payment failed. Please use card payment.',
            ], 400);
        }

        $zipOrderId = $data['id'] ?? null;

        Order::create([
            'user_id'        => $user->id,
            'course_id'      => $course->id,
            'amount'         => $course->price,
            'currency'       => 'AUD',
            'payment_method' => 'zip',
            'status'         => 'pending',
            'zip_order_id'   => $zipOrderId,
        ]);

        return response()->json([
            'status'       => 200,
            'redirect_url' => $data['uri'] ?? $data['redirect_url'] ?? $data['checkoutUri'],
            'zip_order_id' => $zipOrderId,
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'status'  => 500,
            'message' => 'Zip payment unavailable: ' . $e->getMessage(),
        ], 500);
    }
}

    /**
     * Zip callback — after user approves payment on Zip's site.
     */
    public function zipCallback(Request $request)
    {
        $checkoutId = $request->query('checkoutId') ?? $request->query('result');
        $state      = $request->query('result') ?? 'approved'; // approved | cancelled | declined

        if ($state !== 'approved') {
            return redirect(config('app.frontend_url') . '/payment/result?status=failed&method=zip');
        }

        // Find the pending order by zip_order_id
        $order = Order::where('zip_order_id', $checkoutId)->orWhere('zip_order_id', $request->query('checkoutId'))->first();

        if (!$order) {
            return redirect(config('app.frontend_url') . '/payment/result?status=failed&method=zip&reason=order_not_found');
        }

        $order->status = 'paid';
        $order->save();

        if (!Enrollment::where(['user_id' => $order->user_id, 'course_id' => $order->course_id])->exists()) {
            Enrollment::create([
                'user_id'   => $order->user_id,
                'course_id' => $order->course_id,
            ]);
        }

        return redirect(config('app.frontend_url') . '/payment/result?status=success&method=zip&course_id=' . $order->course_id);
    }

    /** Free course enroll (price = 0) */
    public function enrollFree(Request $request)
    {
        $v = Validator::make($request->all(), ['course_id' => 'required|exists:courses,id']);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);

        $course = Course::find($request->course_id);
        $user   = $request->user();

        if ($course->price > 0) {
            return response()->json(['status' => 400, 'message' => 'This is a paid course. Use the payment flow.'], 400);
        }

        if (Enrollment::where(['user_id' => $user->id, 'course_id' => $course->id])->exists()) {
            return response()->json(['status' => 409, 'message' => 'Already enrolled.'], 409);
        }

        Enrollment::create(['user_id' => $user->id, 'course_id' => $course->id]);

        return response()->json(['status' => 200, 'message' => 'You have enrolled successfully!']);
    }
}
