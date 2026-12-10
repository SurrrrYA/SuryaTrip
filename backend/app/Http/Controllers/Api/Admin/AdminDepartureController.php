<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Departure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDepartureController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Departure::with('tourPackage.destination');

        if ($request->filled('tour_package_id')) {
            $query->where('tour_package_id', $request->query('tour_package_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        $departures = $query->orderBy('departure_date', 'desc')->paginate(20);

        // Append computed remaining seats
        $departures->getCollection()->transform(function ($dep) {
            $dep->booked_seats = $dep->booked_seats;
            $dep->remaining_seats = $dep->remaining_seats;
            return $dep;
        });

        return response()->json($departures);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tour_package_id' => 'required|exists:tour_packages,id',
            'departure_date' => 'required|date|after_or_equal:today',
            'booking_deadline' => 'required|date|before_or_equal:departure_date',
            'price_per_person' => 'required|numeric|min:0',
            'capacity' => 'required|integer|min:1',
            'status' => 'required|in:open,closed,cancelled',
        ]);

        $departure = Departure::create($validated);

        return response()->json([
            'message' => 'Jadwal keberangkatan berhasil dibuat.',
            'data' => $departure->load('tourPackage'),
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $departure = Departure::with(['tourPackage', 'bookings.user', 'bookings.latestPayment'])->findOrFail($id);
        $departure->booked_seats = $departure->booked_seats;
        $departure->remaining_seats = $departure->remaining_seats;

        return response()->json([
            'data' => $departure,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $departure = Departure::findOrFail($id);

        $validated = $request->validate([
            'departure_date' => 'required|date',
            'booking_deadline' => 'required|date|before_or_equal:departure_date',
            'price_per_person' => 'required|numeric|min:0',
            'capacity' => 'required|integer|min:1',
            'status' => 'required|in:open,closed,cancelled',
        ]);

        // Ensure new capacity is not less than currently booked seats
        if ($validated['capacity'] < $departure->booked_seats) {
            return response()->json([
                'message' => "Kapasitas baru ({$validated['capacity']}) tidak boleh lebih kecil dari kuota yang sudah terisi ({$departure->booked_seats}).",
            ], 422);
        }

        $departure->update($validated);

        return response()->json([
            'message' => 'Jadwal keberangkatan berhasil diperbarui.',
            'data' => $departure->fresh('tourPackage'),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $departure = Departure::findOrFail($id);

        if ($departure->bookings()->exists()) {
            return response()->json([
                'message' => 'Jadwal keberangkatan tidak dapat dihapus karena sudah memiliki data pemesanan. Anda dapat mengubah statusnya menjadi closed atau cancelled.',
            ], 422);
        }

        $departure->delete();

        return response()->json([
            'message' => 'Jadwal keberangkatan berhasil dihapus.',
        ]);
    }
}
