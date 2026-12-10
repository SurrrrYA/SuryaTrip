<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\BookingService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class BookingController extends Controller
{
    public function __construct(
        protected BookingService $bookingService
    ) {}

    /**
     * Get bookings belonging to authenticated user (FR-08, BR-03).
     */
    public function index(Request $request): JsonResponse
    {
        // Expire overdue bookings in background check
        $this->bookingService->expirePendingBookings();

        $bookings = Booking::where('user_id', $request->user()->id)
            ->with([
                'departure.tourPackage.primaryImage',
                'departure.tourPackage.destination',
                'latestPayment',
                'participants',
            ])
            ->latest()
            ->paginate(10);

        return response()->json($bookings);
    }

    /**
     * Create a new booking (FR-07, BR-01, BR-04, BR-05).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'departure_id' => 'required|exists:departures,id',
            'notes' => 'nullable|string|max:500',
            'participants' => 'required|array|min:1',
            'participants.*.full_name' => 'required|string|max:255',
            'participants.*.identity_number' => 'nullable|string|max:50',
            'participants.*.contact' => 'nullable|string|max:50',
            'participants.*.birth_date' => 'nullable|date',
            'participants.*.special_requirements' => 'nullable|string|max:255',
        ]);

        try {
            $booking = $this->bookingService->createBooking(
                $request->user(),
                (int) $validated['departure_id'],
                $validated['participants'],
                $validated['notes'] ?? null
            );

            return response()->json([
                'message' => 'Pemesanan berhasil dibuat. Silakan lakukan pembayaran sebelum batas waktu.',
                'data' => $booking,
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Get booking details by booking code (BR-02, BR-03).
     */
    public function show(Request $request, string $bookingCode): JsonResponse
    {
        $booking = Booking::where('booking_code', $bookingCode)
            ->with([
                'departure.tourPackage.primaryImage',
                'departure.tourPackage.destination',
                'participants',
                'payments',
                'latestPayment',
                'user:id,name,email,phone',
            ])
            ->firstOrFail();

        // Check authorization policy
        Gate::authorize('view', $booking);

        // Check if expired
        $booking->checkAndMarkExpired();

        return response()->json([
            'data' => $booking->fresh(['departure.tourPackage.primaryImage', 'participants', 'latestPayment', 'user']),
        ]);
    }

    /**
     * Cancel pending booking.
     */
    public function cancel(Request $request, string $bookingCode): JsonResponse
    {
        $booking = Booking::where('booking_code', $bookingCode)->firstOrFail();

        Gate::authorize('cancel', $booking);

        if ($booking->status !== 'pending_payment') {
            return response()->json([
                'message' => 'Hanya pemesanan berstatus menunggu pembayaran yang dapat dibatalkan.',
            ], 422);
        }

        $booking->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Pemesanan telah berhasil dibatalkan. Kuota telah dikembalikan.',
            'data' => $booking,
        ]);
    }
}
