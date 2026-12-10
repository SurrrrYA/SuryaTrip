import React, { useEffect, useState } from 'react';
import { 
  BarChart3, CheckCircle2, Clock, DollarSign, Package, 
  MapPin, Plus, ArrowRight, AlertCircle, RefreshCw 
} from 'lucide-react';
import { api } from '../../api/client';
import { formatRupiah, formatDate, formatDateTime, getBookingStatusInfo } from '../../utils/format';

export default function AdminOverviewView({ onNavigateTab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.getOverview();
      setData(res);
    } catch (err) {
      setError(err.message || 'Gagal memuat ringkasan admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-slate-500">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p>Memuat data operasional TripNusa...</p>
      </div>
    );
  }

  const m = data?.metrics || {};
  const recentBookings = data?.recent_bookings || [];

  return (
    <div className="space-y-8">
      {/* Title & Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Ringkasan Operasional</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Ikhtisar transaksi pemesanan, verifikasi pembayaran sandbox, dan performa katalog.
          </p>
        </div>
        <button
          onClick={fetchOverview}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* KPI METRICS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Omzet Lunas
            </span>
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900">
            {formatRupiah(m.total_revenue || 0)}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Pembayaran terverifikasi (BR-11)</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Reservasi
            </span>
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900">
            {m.total_bookings || 0}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            {m.confirmed_bookings || 0} Terkonfirmasi • {m.pending_bookings || 0} Pending
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-teal-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Paket Wisata Aktif
            </span>
            <Package className="w-5 h-5" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900">
            {m.active_packages || 0}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Status Published di katalog</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Destinasi Aktif
            </span>
            <MapPin className="w-5 h-5" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900">
            {m.active_destinations || 0}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Wilayah wisata terdaftar</p>
        </div>
      </div>

      {/* QUICK ACTIONS BANNER */}
      <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm">Aksi Cepat Pengelolaan</h4>
          <p className="text-xs text-slate-400">Kelola inventori paket atau periksa laporan penjualan</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => onNavigateTab('packages')}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Paket Baru
          </button>
          <button
            onClick={() => onNavigateTab('departures')}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Atur Jadwal Keberangkatan
          </button>
          <button
            onClick={() => onNavigateTab('reports')}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5"
          >
            Buka Laporan
          </button>
        </div>
      </div>

      {/* RECENT BOOKINGS TABLE */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-base text-slate-900">Pemesanan Terbaru</h3>
            <p className="text-xs text-slate-500">Daftar transaksi yang baru saja masuk ke sistem</p>
          </div>
          <button
            onClick={() => onNavigateTab('bookings')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            Lihat Semua Booking
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <th className="py-3 px-3">Kode Booking</th>
                <th className="py-3 px-3">Pemesan</th>
                <th className="py-3 px-3">Paket & Jadwal</th>
                <th className="py-3 px-3">Peserta</th>
                <th className="py-3 px-3">Total Biaya</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentBookings.map((b) => {
                const sInfo = getBookingStatusInfo(b.status);
                return (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                      {b.booking_code}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-800">{b.user?.name || '-'}</p>
                      <p className="text-[10px] text-slate-400">{b.user?.email || '-'}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-800 truncate max-w-xs">
                        {b.departure?.tour_package?.name || '-'}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {formatDate(b.departure?.departure_date)}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-700">
                      {b.participants_count} Org
                    </td>
                    <td className="py-3.5 px-3 font-black text-slate-900">
                      {formatRupiah(b.total_amount)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${sInfo.bg}`}>
                        {sInfo.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
