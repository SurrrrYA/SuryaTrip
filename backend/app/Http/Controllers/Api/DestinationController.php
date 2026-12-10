<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DestinationController extends Controller
{
    /**
     * Get list of active destinations with published package counts.
     */
    public function index(): JsonResponse
    {
        $destinations = Destination::where('status', 'active')
            ->withCount(['packages' => function ($q) {
                $q->where('status', 'published');
            }])
            ->get();

        return response()->json([
            'data' => $destinations,
        ]);
    }

    /**
     * Get single destination by slug with published packages.
     */
    public function show(string $slug): JsonResponse
    {
        $destination = Destination::where('slug', $slug)
            ->where('status', 'active')
            ->with(['packages' => function ($q) {
                $q->where('status', 'published')->with('primaryImage');
            }])
            ->firstOrFail();

        return response()->json([
            'data' => $destination,
        ]);
    }
}
