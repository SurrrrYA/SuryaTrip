<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Booking::with([
            'user:id,name,email,phone',
            'departure.tourPackage:id,name,slug,destination_id',
            'departure.tourPackage.destination:id,name',
            'latestPayment',
            'participants',
        ]);

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('q')) {
            $q = $request->query('q');
            $query->where(function ($bQuery) use ($q) {
                $bQuery->where('booking_code', 'like', "%{$q}%")
                    ->orWhereHas('user', function ($uQuery) use ($q) {
                        $uQuery->where('name', 'like', "%{$q}%")
                               ->orWhere('email', 'like', "%{$q}%")
                               ->orWhere('phone', 'like', "%{$q}%");
                    })
                    ->orWhereHas('participants', function ($pQuery) use ($q) {
                        $pQuery->where('full_name', 'like', "%{$q}%");
                    });
            });
        }

        if ($request->filled('departure_id')) {
            $query->where('departure_id', $request->query('departure_id'));
        }

        $bookings = $query->latest()->paginate(20);

        return response()->json($bookings);
    }

    public function show(int $id): JsonResponse
    {
        $booking = Booking::with([
            'user',
            'departure.tourPackage.destination',
            'departure.tourPackage.primaryImage',
            'participants',
            'payments',
            'latestPayment',
        ])->findOrFail($id);

        $booking->checkAndMarkExpired();

        return response()->json([
            'data' => $booking->fresh(['user', 'departure.tourPackage', 'participants', 'payments', 'latestPayment']),
        ]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $booking = Booking::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:pending_payment,confirmed,cancelled,expired,completed',
            'notes' => 'nullable|string',
        ]);

        $newStatus = $validated['status'];

        // Enforce valid state transitions (BR-09, FR-11)
        if ($booking->status === 'confirmed' && $newStatus === 'expired') {
            return response()->json([
                'message' => 'Pemesanan yang telah berstatus confirmed (dibayar) tidak dapat diubah menjadi expired.',
            ], 422);
        }

        $booking->status = $newStatus;
        if (isset($validated['notes'])) {
            $booking->notes = ($booking->notes ? $booking->notes . " | " : "") . $validated['notes'];
        }
        $booking->save();

        return response()->json([
            'message' => "Status pemesanan berhasil diperbarui menjadi {$newStatus}.",
            'data' => $booking,
        ]);
    }
}
