<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminDestinationController extends Controller
{
    public function index(): JsonResponse
    {
        $destinations = Destination::withCount('packages')->latest()->get();

        return response()->json([
            'data' => $destinations,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:destinations,slug',
            'location' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string|url',
            'status' => 'required|in:active,inactive',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $destination = Destination::create($validated);

        return response()->json([
            'message' => 'Destinasi berhasil ditambahkan.',
            'data' => $destination,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $destination = Destination::with('packages')->findOrFail($id);

        return response()->json([
            'data' => $destination,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $destination = Destination::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => "nullable|string|max:255|unique:destinations,slug,{$id}",
            'location' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string|url',
            'status' => 'required|in:active,inactive',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $destination->update($validated);

        return response()->json([
            'message' => 'Destinasi berhasil diperbarui.',
            'data' => $destination,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $destination = Destination::withCount('packages')->findOrFail($id);

        if ($destination->packages_count > 0) {
            return response()->json([
                'message' => 'Destinasi tidak dapat dihapus karena masih digunakan oleh beberapa paket tur.',
            ], 422);
        }

        $destination->delete();

        return response()->json([
            'message' => 'Destinasi berhasil dihapus.',
        ]);
    }
}
