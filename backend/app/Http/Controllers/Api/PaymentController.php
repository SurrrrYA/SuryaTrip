<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\PaymentService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function __construct(
        protected PaymentService $paymentService
    ) {}

    /**
     * Initiate payment for a booking (FR-09).
     */
    public function initiate(Request $request, string $bookingCode): JsonResponse
    {
        $booking = Booking::where('booking_code', $bookingCode)->firstOrFail();

        Gate::authorize('pay', $booking);

        $method = $request->input('payment_method', 'qris');

        try {
            $payment = $this->paymentService->initiatePayment($booking, $method);

            return response()->json([
                'message' => 'Sesi pembayaran sandbox berhasil dibuat.',
                'data' => $payment,
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Webhook endpoint for provider notification (FR-10, BR-06, BR-07).
     */
    public function webhook(Request $request, string $provider): JsonResponse
    {
        // Signature verification for provider callbacks.
        $signature = $request->header('X-SuryaTrip-Signature') ?? $request->input('signature');
        $signature = is_string($signature) ? $signature : null;
        $expectedSignature = config('services.payment.webhook_secret');

        if (!is_string($expectedSignature) || $expectedSignature === '') {
            Log::error('Payment webhook rejected: secret not configured', ['provider' => $provider]);

            return response()->json(['message' => 'Webhook is not configured.'], 503);
        }

        if ($signature === null || !hash_equals($expectedSignature, $signature)) {
            Log::warning('Payment webhook rejected: invalid signature', ['provider' => $provider]);

            return response()->json(['message' => 'Invalid signature.'], 401);
        }

        $validated = $request->validate([
            'provider_reference' => 'required|string',
            'status' => 'required|in:paid,failed,expired',
            'raw_event_reference' => 'nullable|string',
            'payload' => 'nullable|array',
        ]);

        try {
            $payment = $this->paymentService->processWebhook(
                $validated['provider_reference'],
                $validated['status'],
                $validated['raw_event_reference'] ?? null,
                $validated['payload'] ?? []
            );

            Log::info("Payment webhook processed successfully", [
                'provider' => $provider,
                'reference' => $payment->provider_reference,
                'status' => $payment->status,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Webhook berhasil diproses.',
                'payment' => [
                    'reference' => $payment->provider_reference,
                    'status' => $payment->status,
                    'paid_at' => $payment->paid_at,
                ],
            ]);
        } catch (Exception $e) {
            Log::error("Payment webhook failed", ['error' => $e->getMessage()]);
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Simulate payment success in sandbox environment (for testing and demo interactive UI).
     */
    public function simulateSuccess(Request $request, string $providerReference): JsonResponse
    {
        try {
            $payment = $this->paymentService->processWebhook(
                $providerReference,
                'paid',
                'SIMULATED-MANUAL-' . time(),
                [
                    'source' => 'sandbox_simulator',
                    'timestamp' => now()->toIso8601String(),
                    'simulation_actor' => $request->user() ? $request->user()->email : 'guest',
                ]
            );

            return response()->json([
                'message' => 'Simulasi pembayaran sandbox berhasil! Booking Anda telah terkonfirmasi.',
                'data' => $payment->load('booking.departure.tourPackage'),
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
