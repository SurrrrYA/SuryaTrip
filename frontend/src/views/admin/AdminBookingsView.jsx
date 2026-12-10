import React, { useEffect, useState } from 'react';
import { 
  ClipboardList, Search, Edit3, Eye, AlertCircle, X, 
  CheckCircle2, Clock, Users, ArrowRight 
} from 'lucide-react';
import { api } from '../../api/client';
import { formatRupiah, formatDate, formatDateTime, getBookingStatusInfo, getPaymentStatusInfo } from '../../utils/format';

export default function AdminBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected booking for drawer & status edit
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [editStatusModal, setEditStatusModal] = useState(null);
  const [newStatus, setNewStatus] = useState('confirmed');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.q = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.admin.getBookings(params);
      setBookings(res.data || []);
    } catch (err) {
      console.error('Error fetching admin bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [search, statusFilter]);

  const openStatusModal = (b) => {
    setEditStatusModal(b);
    setNewStatus(b.status);
    setAdminNotes('');
    setError(null);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError(null);

    try {
      await api.admin.updateBookingStatus(editStatusModal.id, newStatus, adminNotes);
      setEditStatusModal(null);
      fetchBookings();
    } catch (err) {
      setError(err.message || 'Gagal mengubah status pemesanan.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Operasional Pemesanan</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola seluruh manifes pemesanan pelanggan, validasi kehadiran tiket, dan audit transaksi.
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari kode booking, nama pemesan, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-emerald-500 outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:border-emerald-500 outline-none"
        >
          <option value="">Semua Status Booking</option>
          <option value="pending_payment">Menunggu Pembayaran</option>
          <option value="confirmed">Terkonfirmasi (Lunas)</option>
          <option value="completed">Perjalanan Selesai</option>
          <option value="cancelled">Dibatalkan</option>
          <option value="expired">Kedaluwarsa</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-400 uppercase text-[10px] font-bold">
                <th className="py-3.5 px-4">Kode Booking</th>
                <th className="py-3.5 px-4">Pelanggan</th>
                <th className="py-3.5 px-4">Paket & Jadwal</th>
                <th className="py-3.5 px-4">Peserta</th>
                <th className="py-3.5 px-4">Total Biaya</th>
                <th className="py-3.5 px-4">Pembayaran</th>
                <th className="py-3.5 px-4">Status Booking</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Memuat data pemesanan...
                  </td>
                </tr>
              ) : bookings.length > 0 ? (
                bookings.map((b) => {
                  const bStatus = getBookingStatusInfo(b.status);
                  const pStatus = getPaymentStatusInfo(b.latest_payment?.status);

                  return (
                    <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {b.booking_code}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{b.user?.name || '-'}</p>
                        <p className="text-[10px] text-slate-400">{b.user?.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 leading-tight">
                          {b.departure?.tour_package?.name || '-'}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {formatDate(b.departure?.departure_date)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-700">
                        {b.participants_count} Org
                      </td>
                      <td className="py-3.5 px-4 font-black text-slate-900">
                        {formatRupiah(b.total_amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full font-bold text-[9px] ${pStatus.bg}`}>
                          {pStatus.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${bStatus.bg}`}>
                          {bStatus.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-slate-50"
                            title="Lihat Detail Peserta"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openStatusModal(b)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                            title="Ubah Status Operasional"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Tidak ada transaksi pemesanan ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL DRAWER MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/50  flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 border border-slate-100 shadow-sm text-left max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Manifes Peserta Booking</h3>
                <p className="font-mono text-xs font-bold text-emerald-700">{selectedBooking.booking_code}</p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-900 text-sm">
                  {selectedBooking.departure?.tour_package?.name}
                </p>
                <p className="text-slate-500">
                  Pemesan: <strong>{selectedBooking.user?.name}</strong> ({selectedBooking.user?.email} - {selectedBooking.user?.phone || 'No Phone'})
                </p>
                <p className="text-slate-500">
                  Tanggal Berangkat: <strong>{formatDate(selectedBooking.departure?.departure_date)}</strong>
                </p>
                {selectedBooking.notes && (
                  <p className="text-slate-600 pt-1 border-t border-slate-200">
                    Catatan Pelanggan: <em>"{selectedBooking.notes}"</em>
                  </p>
                )}
              </div>

              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-2">
                  Daftar Peserta Perjalanan ({selectedBooking.participants?.length || selectedBooking.participants_count} Orang)
                </h4>
                <div className="space-y-2">
                  {selectedBooking.participants?.map((p, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                      <div className="flex justify-between">
                        <span className="font-bold text-slate-900">
                          #{idx + 1}. {p.full_name}
                        </span>
                        {p.special_requirements && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                            {p.special_requirements}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Kontak: {p.contact || '-'} {p.identity_number && `| NIK: ${p.identity_number}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {editStatusModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50  flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-slate-100 shadow-sm text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Ubah Status Pemesanan</h3>
              <button
                onClick={() => setEditStatusModal(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleUpdateStatus} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-500 text-[11px]">Kode Booking</label>
                <p className="font-mono font-black text-sm text-slate-900">
                  {editStatusModal.booking_code}
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Status Baru yang Sah (FR-11)</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 font-semibold"
                >
                  <option value="pending_payment">pending_payment (Menunggu Pembayaran)</option>
                  <option value="confirmed">confirmed (Terkonfirmasi Lunas)</option>
                  <option value="completed">completed (Perjalanan Telah Selesai)</option>
                  <option value="cancelled">cancelled (Dibatalkan)</option>
                  <option value="expired">expired (Kedaluwarsa)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan Operasional / Alasan</label>
                <textarea
                  rows={2}
                  placeholder="Misal: Tamu telah check-in, atau verifikasi transfer manual..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditStatusModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {updating ? 'Menyimpan...' : 'Perbarui Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
