<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function __construct(
        protected ReportService $reportService
    ) {}

    /**
     * Get admin dashboard overview metrics.
     */
    public function overview(): JsonResponse
    {
        $overview = $this->reportService->getOverview();

        return response()->json($overview);
    }

    /**
     * Get sales and booking report with date filters (FR-12, BR-11).
     */
    public function salesReport(Request $request): JsonResponse
    {
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        $report = $this->reportService->getSalesReport($startDate, $endDate);

        return response()->json($report);
    }
}
