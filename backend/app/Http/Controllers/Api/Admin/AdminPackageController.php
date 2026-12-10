<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ItineraryItem;
use App\Models\PackageImage;
use App\Models\TourPackage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminPackageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = TourPackage::with(['destination', 'primaryImage'])
            ->withCount('departures');

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('destination_id')) {
            $query->where('destination_id', $request->query('destination_id'));
        }

        if ($request->filled('q')) {
            $q = $request->query('q');
            $query->where('name', 'like', "%{$q}%");
        }

        $packages = $query->latest()->paginate(15);

        return response()->json($packages);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'destination_id' => 'required|exists:destinations,id',
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:tour_packages,slug',
            'description' => 'required|string',
            'highlights' => 'nullable|array',
            'inclusions' => 'nullable|array',
            'exclusions' => 'nullable|array',
            'meeting_point' => 'nullable|string|max:255',
            'base_price' => 'required|numeric|min:0',
            'duration_days' => 'required|integer|min:1',
            'featured' => 'boolean',
            'status' => 'required|in:draft,published,archived',
            'images' => 'nullable|array',
            'images.*.image_path' => 'required|string',
            'images.*.is_primary' => 'boolean',
            'itineraries' => 'nullable|array',
            'itineraries.*.day_number' => 'required|integer|min:1',
            'itineraries.*.title' => 'required|string|max:255',
            'itineraries.*.description' => 'required|string',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']) . '-' . Str::random(4);
        }

        $package = DB::transaction(function () use ($validated) {
            $package = TourPackage::create([
                'destination_id' => $validated['destination_id'],
                'name' => $validated['name'],
                'slug' => $validated['slug'],
                'description' => $validated['description'],
                'highlights' => $validated['highlights'] ?? [],
                'inclusions' => $validated['inclusions'] ?? [],
                'exclusions' => $validated['exclusions'] ?? [],
                'meeting_point' => $validated['meeting_point'] ?? null,
                'base_price' => $validated['base_price'],
                'duration_days' => $validated['duration_days'],
                'featured' => $validated['featured'] ?? false,
                'status' => $validated['status'],
            ]);

            // Save images
            if (! empty($validated['images'])) {
                foreach ($validated['images'] as $idx => $img) {
                    PackageImage::create([
                        'tour_package_id' => $package->id,
                        'image_path' => $img['image_path'],
                        'alt_text' => $package->name,
                        'sort_order' => $idx + 1,
                        'is_primary' => $img['is_primary'] ?? ($idx === 0),
                    ]);
                }
            }

            // Save itineraries
            if (! empty($validated['itineraries'])) {
                foreach ($validated['itineraries'] as $idx => $item) {
                    ItineraryItem::create([
                        'tour_package_id' => $package->id,
                        'day_number' => $item['day_number'],
                        'title' => $item['title'],
                        'description' => $item['description'],
                        'sort_order' => $idx + 1,
                    ]);
                }
            }

            return $package;
        });

        return response()->json([
            'message' => 'Paket wisata berhasil dibuat.',
            'data' => $package->load(['destination', 'images', 'itineraries']),
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $package = TourPackage::with(['destination', 'images', 'itineraries', 'departures'])->findOrFail($id);

        return response()->json([
            'data' => $package,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $package = TourPackage::findOrFail($id);

        $validated = $request->validate([
            'destination_id' => 'required|exists:destinations,id',
            'name' => 'required|string|max:255',
            'slug' => "nullable|string|max:255|unique:tour_packages,slug,{$id}",
            'description' => 'required|string',
            'highlights' => 'nullable|array',
            'inclusions' => 'nullable|array',
            'exclusions' => 'nullable|array',
            'meeting_point' => 'nullable|string|max:255',
            'base_price' => 'required|numeric|min:0',
            'duration_days' => 'required|integer|min:1',
            'featured' => 'boolean',
            'status' => 'required|in:draft,published,archived',
            'images' => 'nullable|array',
            'itineraries' => 'nullable|array',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        DB::transaction(function () use ($package, $validated) {
            $package->update([
                'destination_id' => $validated['destination_id'],
                'name' => $validated['name'],
                'slug' => $validated['slug'],
                'description' => $validated['description'],
                'highlights' => $validated['highlights'] ?? [],
                'inclusions' => $validated['inclusions'] ?? [],
                'exclusions' => $validated['exclusions'] ?? [],
                'meeting_point' => $validated['meeting_point'] ?? null,
                'base_price' => $validated['base_price'],
                'duration_days' => $validated['duration_days'],
                'featured' => $validated['featured'] ?? false,
                'status' => $validated['status'],
            ]);

            // Sync images if passed
            if (isset($validated['images'])) {
                $package->images()->delete();
                foreach ($validated['images'] as $idx => $img) {
                    PackageImage::create([
                        'tour_package_id' => $package->id,
                        'image_path' => $img['image_path'],
                        'alt_text' => $package->name,
                        'sort_order' => $idx + 1,
                        'is_primary' => $img['is_primary'] ?? ($idx === 0),
                    ]);
                }
            }

            // Sync itineraries if passed
            if (isset($validated['itineraries'])) {
                $package->itineraries()->delete();
                foreach ($validated['itineraries'] as $idx => $item) {
                    ItineraryItem::create([
                        'tour_package_id' => $package->id,
                        'day_number' => $item['day_number'],
                        'title' => $item['title'],
                        'description' => $item['description'],
                        'sort_order' => $idx + 1,
                    ]);
                }
            }
        });

        return response()->json([
            'message' => 'Paket wisata berhasil diperbarui.',
            'data' => $package->fresh(['destination', 'images', 'itineraries']),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $package = TourPackage::findOrFail($id);

        // Check if package has any active bookings
        $hasBookings = $package->departures()
            ->whereHas('bookings')
            ->exists();

        if ($hasBookings) {
            // Soft-protect by archiving instead of deleting per BR-10
            $package->update(['status' => 'archived']);
            return response()->json([
                'message' => 'Paket memiliki riwayat transaksi sehingga diubah statusnya menjadi diarsipkan (archived).',
            ]);
        }

        $package->delete();

        return response()->json([
            'message' => 'Paket wisata berhasil dihapus.',
        ]);
    }
}
