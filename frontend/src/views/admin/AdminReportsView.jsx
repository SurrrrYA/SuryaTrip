import React, { useEffect, useState } from 'react';
import { TrendingUp, Calendar, Filter, DollarSign, CheckCircle2, Package, ArrowUpRight } from 'lucide-react';
import { api } from '../../api/client';
import { formatRupiah, formatDate } from '../../utils/format';

export default function AdminReportsView() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Defaults: last 30 days
  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(thirtyDaysAgo);
  const [endDate, setEndDate] = useState(today);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.admin.getSalesReport(startDate, endDate);
      setReportData(res);
    } catch (err) {
      console.error('Error fetching sales report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchReport();
  };

  const summary = reportData?.summary || {};
  const dailyTrend = reportData?.daily_trend || [];
  const topPackages = reportData?.top_packages || [];

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Laporan Penjualan & Keuangan</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Analisis omzet dari pembayaran terverifikasi, volume booking, dan performa paket wisata.
          </p>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-white p-4 rounded-lg border border-slate-200 flex flex-wrap gap-3 items-center justify-between"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Periode:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
            />
            <span className="text-slate-400">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800"
          >
            Terapkan Filter
          </button>
        </div>

        <span className="text-[11px] text-slate-400">
          Aturan BR-11: Hanya pembayaran paid yang dihitung dalam omzet.
        </span>
      </form>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Omzet Terverifikasi
            </span>
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">
            {formatRupiah(summary.verified_revenue || 0)}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            Dari {summary.successful_payments || 0} transaksi berhasil
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Reservasi Masuk
            </span>
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">
            {summary.total_bookings || 0}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Semua status pemesanan dalam periode</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Distribusi Status Booking
            </span>
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-1">
            {summary.status_breakdown &&
              Object.entries(summary.status_breakdown).map(([status, count]) => (
                <div key={status} className="flex justify-between text-[11px]">
                  <span className="capitalize text-slate-500">{status}:</span>
                  <span className="font-bold text-slate-800">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Two-Column Report Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Sales Table */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900">Tren Pendapatan Harian</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Transaksi</th>
                  <th className="py-2.5 px-3 text-right">Pendapatan Bersih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailyTrend.length > 0 ? (
                  dailyTrend.map((d, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {formatDate(d.date)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {d.transactions_count} Sukses
                      </td>
                      <td className="py-2.5 px-3 text-right font-black text-emerald-700">
                        {formatRupiah(d.revenue)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-400">
                      Tidak ada rekonsiliasi pembayaran pada rentang tanggal ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Packages Ranking */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900">Paket Wisata Paling Laris</h3>
          <div className="space-y-3">
            {topPackages.length > 0 ? (
              topPackages.map((pkg, i) => (
                <div
                  key={pkg.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-[11px]">
                      {i + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 leading-tight">{pkg.name}</h4>
                      <p className="text-[10px] text-slate-500">{formatRupiah(pkg.base_price)} / pax</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                    {pkg.bookings_count} Booking
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">
                Belum ada data ranking paket.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
