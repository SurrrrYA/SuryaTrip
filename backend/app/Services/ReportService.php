<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Destination;
use App\Models\Payment;
use App\Models\TourPackage;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * Get dashboard summary overview.
     */
    public function getOverview(): array
    {
        $totalBookings = Booking::count();
        $confirmedBookings = Booking::where('status', 'confirmed')->count();
        $pendingBookings = Booking::where('status', 'pending_payment')->count();
        $cancelledBookings = Booking::where('status', 'cancelled')->count();
        $expiredBookings = Booking::where('status', 'expired')->count();

        // Revenue from verified paid payments (BR-11)
        $totalRevenue = (float) Payment::where('status', 'paid')->sum('amount');

        $activePackagesCount = TourPackage::where('status', 'published')->count();
        $destinationsCount = Destination::where('status', 'active')->count();

        $recentBookings = Booking::with(['user', 'departure.tourPackage', 'latestPayment'])
            ->latest()
            ->take(6)
            ->get();

        return [
            'metrics' => [
                'total_bookings' => $totalBookings,
                'confirmed_bookings' => $confirmedBookings,
                'pending_bookings' => $pendingBookings,
                'cancelled_bookings' => $cancelledBookings,
                'expired_bookings' => $expiredBookings,
                'total_revenue' => $totalRevenue,
                'active_packages' => $activePackagesCount,
                'active_destinations' => $destinationsCount,
            ],
            'recent_bookings' => $recentBookings,
        ];
    }

    /**
     * Get sales report with date filter (FR-12, BR-11).
     */
    public function getSalesReport(?string $startDate = null, ?string $endDate = null): array
    {
        $start = $startDate ? Carbon::parse($startDate)->startOfDay() : Carbon::now()->subDays(30)->startOfDay();
        $end = $endDate ? Carbon::parse($endDate)->endOfDay() : Carbon::now()->endOfDay();

        $paymentsQuery = Payment::where('status', 'paid')
            ->whereBetween('paid_at', [$start, $end]);

        $verifiedRevenue = (float) (clone $paymentsQuery)->sum('amount');
        $successfulPaymentsCount = (clone $paymentsQuery)->count();

        $bookingsQuery = Booking::whereBetween('created_at', [$start, $end]);
        $totalBookingsCount = (clone $bookingsQuery)->count();

        // Status breakdown
        $statusBreakdown = (clone $bookingsQuery)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        // Daily trend for the selected period
        $dailySales = Payment::where('status', 'paid')
            ->whereBetween('paid_at', [$start, $end])
            ->select(
                DB::raw('DATE(paid_at) as date'),
                DB::raw('SUM(amount) as revenue'),
                DB::raw('COUNT(*) as transactions_count')
            )
            ->groupBy(DB::raw('DATE(paid_at)'))
            ->orderBy('date')
            ->get();

        // Top packages
        $topPackages = TourPackage::withCount(['departures as bookings_count' => function ($q) use ($start, $end) {
            $q->join('bookings', 'departures.id', '=', 'bookings.departure_id')
              ->where('bookings.status', 'confirmed')
              ->whereBetween('bookings.created_at', [$start, $end]);
        }])
        ->orderByDesc('bookings_count')
        ->take(5)
        ->get(['id', 'name', 'slug', 'base_price']);

        return [
            'period' => [
                'start_date' => $start->toDateString(),
                'end_date' => $end->toDateString(),
            ],
            'summary' => [
                'verified_revenue' => $verifiedRevenue,
                'successful_payments' => $successfulPaymentsCount,
                'total_bookings' => $totalBookingsCount,
                'status_breakdown' => $statusBreakdown,
            ],
            'daily_trend' => $dailySales,
            'top_packages' => $topPackages,
        ];
    }
}
