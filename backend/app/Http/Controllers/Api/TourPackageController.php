<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TourPackage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TourPackageController extends Controller
{
    /**
     * Public catalog with search, filtering, and pagination (FR-01, FR-02).
     */
    public function index(Request $request): JsonResponse
    {
        $query = TourPackage::where('status', 'published')
            ->with(['destination', 'primaryImage']);

        // Search keyword
        if ($request->filled('q')) {
            $keyword = $request->query('q');
            $query->where(function ($q) use ($keyword) {
                $q->where('name', 'like', "%{$keyword}%")
                  ->orWhere('description', 'like', "%{$keyword}%")
                  ->orWhereHas('destination', function ($dq) use ($keyword) {
                      $dq->where('name', 'like', "%{$keyword}%")
                         ->orWhere('location', 'like', "%{$keyword}%");
                  });
            });
        }

        // Filter by destination slug
        if ($request->filled('destination')) {
            $query->whereHas('destination', function ($dq) use ($request) {
                $dq->where('slug', $request->query('destination'));
            });
        }

        // Filter by destination ID
        if ($request->filled('destination_id')) {
            $query->where('destination_id', $request->query('destination_id'));
        }

        // Price range
        if ($request->filled('min_price')) {
            $query->where('base_price', '>=', (float) $request->query('min_price'));
        }
        if ($request->filled('max_price')) {
            $query->where('base_price', '<=', (float) $request->query('max_price'));
        }

        // Duration filter
        if ($request->filled('duration')) {
            $query->where('duration_days', (int) $request->query('duration'));
        }

        // Featured only
        if ($request->boolean('featured')) {
            $query->where('featured', true);
        }

        // Sorting
        $sort = $request->query('sort', 'newest');
        switch ($sort) {
            case 'price_asc':
                $query->orderBy('base_price', 'asc');
                break;
            case 'price_desc':
                $query->orderBy('base_price', 'desc');
                break;
            case 'duration_asc':
                $query->orderBy('duration_days', 'asc');
                break;
            case 'duration_desc':
                $query->orderBy('duration_days', 'desc');
                break;
            case 'name_asc':
                $query->orderBy('name', 'asc');
                break;
            case 'newest':
            default:
                $query->latest();
                break;
        }

        $perPage = (int) $request->query('per_page', 9);
        $packages = $query->paginate($perPage);

        return response()->json($packages);
    }

    /**
     * Get featured packages for homepage showcase.
     */
    public function featured(): JsonResponse
    {
        $packages = TourPackage::where('status', 'published')
            ->where('featured', true)
            ->with(['destination', 'primaryImage'])
            ->take(6)
            ->get();

        return response()->json([
            'data' => $packages,
        ]);
    }

    /**
     * Get package detail with gallery, itinerary, reviews, and available departures (FR-01, FR-06).
     */
    public function show(string $slug): JsonResponse
    {
        $package = TourPackage::where('slug', $slug)
            ->where('status', 'published')
            ->with([
                'destination',
                'images',
                'itineraries',
                'reviews.user',
                'departures' => function ($q) {
                    $q->where('status', 'open')
                      ->where('booking_deadline', '>=', now())
                      ->orderBy('departure_date');
                },
            ])
            ->firstOrFail();

        // Calculate dynamic remaining seats for departures
        $departuresData = $package->departures->map(function ($departure) {
            return [
                'id' => $departure->id,
                'departure_date' => $departure->departure_date->format('Y-m-d'),
                'booking_deadline' => $departure->booking_deadline->toIso8601String(),
                'price_per_person' => (float) $departure->price_per_person,
                'capacity' => $departure->capacity,
                'booked_seats' => $departure->booked_seats,
                'remaining_seats' => $departure->remaining_seats,
                'is_available' => $departure->isAvailable(1),
                'status' => $departure->status,
            ];
        });

        // Review summary
        $avgRating = $package->reviews()->avg('rating') ?: 5.0;
        $reviewsCount = $package->reviews()->count();

        return response()->json([
            'data' => [
                'id' => $package->id,
                'name' => $package->name,
                'slug' => $package->slug,
                'description' => $package->description,
                'highlights' => $package->highlights ?? [],
                'inclusions' => $package->inclusions ?? [],
                'exclusions' => $package->exclusions ?? [],
                'meeting_point' => $package->meeting_point,
                'base_price' => (float) $package->base_price,
                'duration_days' => $package->duration_days,
                'featured' => $package->featured,
                'status' => $package->status,
                'destination' => $package->destination,
                'images' => $package->images,
                'itineraries' => $package->itineraries,
                'departures' => $departuresData,
                'reviews' => $package->reviews,
                'rating_summary' => [
                    'average' => round($avgRating, 1),
                    'count' => $reviewsCount,
                ],
            ],
        ]);
    }
}
