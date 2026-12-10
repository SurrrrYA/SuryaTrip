import React, { useEffect, useState } from 'react';
import { Calendar, CreditCard, RefreshCw, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { formatRupiah, formatDate, formatDateTime, getBookingStatusInfo } from '../utils/format';

export default function MyBookingsView({ onPayBooking, onExploreCatalog }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellingCode, setCancellingCode] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getMyBookings();
      setBookings(res.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat pemesanan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingCode) => {
    if (!confirm('Batalkan pemesanan ini? Kuota akan dilepas kembali.')) return;

    setCancellingCode(bookingCode);
    try {
      await api.cancelBooking(bookingCode);
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Gagal membatalkan pemesanan.');
    } finally {
      setCancellingCode(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'all') return true;
    return b.status === filterStatus;
  });

  const filterTabs = [
    { key: 'all', label: 'Semua' },
    { key: 'pending_payment', label: 'Menunggu pembayaran' },
    { key: 'confirmed', label: 'Lunas' },
    { key: 'cancelled', label: 'Dibatalkan' },
    { key: 'expired', label: 'Kedaluwarsa' },
  ];

  return (
    <div className="container py-10">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Akun</p>
          <h1 className="mt-2 text-h1">Pemesanan saya</h1>
          <p className="mt-2 text-body-sm">
            Status pembayaran, kode booking, dan jadwal keberangkatan.
          </p>
        </div>
        <button onClick={fetchBookings} className="btn btn-secondary btn-sm self-start">
          <RefreshCw className="h-3.5 w-3.5" />
          Segarkan
        </button>
      </header>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`rounded-md border px-3 py-1.5 text-xs transition-colors ${
              filterStatus === tab.key
                ? 'border-slate-900 bg-slate-900 font-medium text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-14 text-center">
          <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
          <p className="text-xs text-slate-500">Memuat pemesanan...</p>
        </div>
      ) : filteredBookings.length > 0 ? (
        <div className="mt-5 space-y-3">
          {filteredBookings.map((b) => {
            const statusInfo = getBookingStatusInfo(b.status);
            const tourPkg = b.departure?.tour_package;
            const isPending = b.status === 'pending_payment';

            return (
              <article key={b.id} className="card p-5">
                <div className="flex flex-col justify-between gap-2.5 border-b border-slate-100 pb-3 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-medium text-slate-800">
                      {b.booking_code}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Dibuat {formatDateTime(b.created_at)}
                    </span>
                  </div>

                  <span className={`badge ${statusInfo.bg}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                    {statusInfo.label}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 items-center gap-5 md:grid-cols-12">
                  <div className="flex gap-3 md:col-span-6">
                    <img
                      src={
                        tourPkg?.primary_image?.image_path ||
                        'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={tourPkg?.name || 'Paket'}
                      className="h-16 w-16 shrink-0 rounded-md border border-slate-200 bg-slate-100 object-cover"
                    />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        {tourPkg?.destination?.name || 'Indonesia'}
                      </p>
                      <h2 className="mt-0.5 text-sm font-medium text-slate-900">
                        {tourPkg?.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3 w-3" />
                        {formatDate(b.departure?.departure_date)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs md:col-span-3">
                    <p className="flex items-center gap-1 text-slate-600">
                      <Users className="h-3 w-3 text-slate-400" />
                      {b.participants_count} peserta
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Harga satuan {formatRupiah(b.unit_price_snapshot)}
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {formatRupiah(b.total_amount)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 sm:flex-row md:col-span-3 md:flex-col">
                    {isPending && (
                      <button
                        onClick={() => onPayBooking(b)}
                        className="btn btn-primary btn-sm w-full"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Bayar sekarang
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedBooking(b)}
                      className="btn btn-secondary btn-sm w-full"
                    >
                      Detail
                    </button>

                    {isPending && (
                      <button
                        onClick={() => handleCancelBooking(b.booking_code)}
                        disabled={cancellingCode === b.booking_code}
                        className="text-left text-[11px] text-rose-600 hover:underline"
                      >
                        Batalkan pemesanan
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card mt-5 px-6 py-14 text-center">
          <Calendar className="mx-auto h-6 w-6 text-slate-300" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">Belum ada pemesanan</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
            {filterStatus === 'all'
              ? 'Kamu belum memiliki riwayat reservasi.'
              : `Tidak ada pemesanan dengan status ini.`}
          </p>
          <button onClick={onExploreCatalog} className="btn btn-primary btn-sm mt-4">
            Lihat paket wisata
          </button>
        </div>
      )}

      {/* Detail modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="card max-h-[85vh] w-full max-w-lg overflow-y-auto p-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Rincian pemesanan</h2>
                <p className="mt-0.5 font-mono text-xs text-emerald-700">
                  {selectedBooking.booking_code}
                </p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-sm font-medium text-slate-900">
                  {selectedBooking.departure?.tour_package?.name}
                </p>
                <p className="mt-1 text-slate-500">
                  Keberangkatan{' '}
                  <span className="font-medium text-slate-800">
                    {formatDate(selectedBooking.departure?.departure_date)}
                  </span>
                </p>
                <p className="mt-1 text-slate-500">
                  Meeting point{' '}
                  <span className="font-medium text-slate-800">
                    {selectedBooking.departure?.tour_package?.meeting_point || 'Hubungi operator'}
                  </span>
                </p>
              </div>

              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Peserta ({selectedBooking.participants?.length || selectedBooking.participants_count})
                </h3>
                <div className="mt-2 space-y-1.5">
                  {selectedBooking.participants?.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between gap-3 rounded-md border border-slate-200 px-3 py-2"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{p.full_name}</p>
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          {p.contact || '-'}
                          {p.identity_number ? ` · NIK ${p.identity_number}` : ''}
                        </p>
                      </div>
                      {p.special_requirements && (
                        <span className="self-center text-[10px] text-slate-500">
                          {p.special_requirements}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {selectedBooking.latest_payment && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3.5">
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                    Pembayaran
                  </h3>
                  <p className="mt-1 text-emerald-900">
                    Referensi <span className="font-mono">{selectedBooking.latest_payment.provider_reference}</span>
                  </p>
                  <p className="mt-0.5 text-emerald-900">
                    Status <span className="font-medium uppercase">{selectedBooking.latest_payment.status}</span>
                  </p>
                  {selectedBooking.latest_payment.paid_at && (
                    <p className="mt-0.5 text-emerald-900">
                      Dibayar {formatDateTime(selectedBooking.latest_payment.paid_at)}
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="btn btn-secondary mt-5 w-full"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
