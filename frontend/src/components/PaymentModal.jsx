import React, { useState, useEffect } from 'react';
import {
  X,
  QrCode,
  Building,
  CheckCircle2,
  Clock,
  Copy,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatRupiah } from '../utils/format';
import { api } from '../api/client';

export default function PaymentModal({ isOpen, onClose, booking, onPaymentSuccess }) {
  const [method, setMethod] = useState('qris');
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!isOpen || !booking) return;

    setIsSuccess(booking.status === 'confirmed');

    async function init() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.initiatePayment(booking.booking_code, method);
        setPaymentData(res.data);
      } catch (err) {
        setError(err.message || 'Gagal memulai sesi pembayaran sandbox.');
      } finally {
        setLoading(false);
      }
    }

    if (booking.status === 'pending_payment') init();
  }, [isOpen, booking, method]);

  useEffect(() => {
    if (!booking?.expires_at) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const expiry = new Date(booking.expires_at).getTime();
      const diff = expiry - now;

      if (diff <= 0) {
        setTimeLeft('Kedaluwarsa');
        clearInterval(interval);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}j ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [booking]);

  if (!isOpen || !booking) return null;

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulatePayment = async () => {
    if (!paymentData?.provider_reference) return;

    setSimulating(true);
    setError(null);

    try {
      const res = await api.simulatePaymentSuccess(paymentData.provider_reference);

      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 },
      });

      setIsSuccess(true);
      if (onPaymentSuccess) onPaymentSuccess(res.data?.booking || booking);
    } catch (err) {
      setError(err.message || 'Gagal memproses simulasi pembayaran.');
    } finally {
      setSimulating(false);
    }
  };

  const virtualAccount = paymentData?.payload?.virtual_account || '8801928371928371';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="card relative w-full max-w-lg overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Pembayaran sandbox
                </span>
                {booking.status === 'pending_payment' && (
                  <span className="badge badge-amber">
                    <Clock className="h-3 w-3" />
                    {timeLeft || '02:00:00'}
                  </span>
                )}
              </div>
              <h2 className="mt-1.5 text-lg font-semibold text-slate-900">
                {isSuccess ? 'Pembayaran berhasil' : 'Selesaikan pembayaran'}
              </h2>
              <p className="mt-1 font-mono text-xs text-slate-500">{booking.booking_code}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-5">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">Tiket terkonfirmasi</h3>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Pembayaran sudah diverifikasi. Kuota perjalanan tercatat atas nama kamu.
              </p>

              <dl className="mt-5 space-y-2 rounded-md border border-slate-200 bg-slate-50 p-4 text-left text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Total dibayar</dt>
                  <dd className="font-medium text-slate-900">{formatRupiah(booking.total_amount)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Metode</dt>
                  <dd className="font-medium uppercase text-slate-900">{method}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Status</dt>
                  <dd className="font-medium text-emerald-700">Lunas</dd>
                </div>
              </dl>

              <button onClick={onClose} className="btn btn-secondary mt-5 w-full">
                Lihat detail pemesanan
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Total tagihan</p>
                  <p className="mt-0.5 text-xl font-semibold text-slate-900">
                    {formatRupiah(booking.total_amount)}
                  </p>
                </div>
                <span className="badge badge-emerald">Sandbox aktif</span>
              </div>

              <div>
                <p className="label">Metode pembayaran</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMethod('qris')}
                    className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2.5 text-xs transition-colors ${
                      method === 'qris'
                        ? 'border-emerald-700 bg-emerald-50 font-medium text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    QRIS
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod('va')}
                    className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2.5 text-xs transition-colors ${
                      method === 'va'
                        ? 'border-emerald-700 bg-emerald-50 font-medium text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Building className="h-3.5 w-3.5" />
                    Virtual account
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="py-8 text-center">
                  <span className="mx-auto mb-2 block h-5 w-5 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
                  <p className="text-xs text-slate-500">Menghubungkan ke payment sandbox...</p>
                </div>
              ) : method === 'qris' ? (
                <div className="rounded-md border border-slate-200 p-4 text-center">
                  <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-md border border-slate-200 bg-white p-2">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                        paymentData?.payload?.qris_string || booking.booking_code
                      )}`}
                      alt="QRIS sandbox"
                      className="h-36 w-36 object-contain"
                    />
                  </div>
                  <p className="mt-3 text-xs font-medium text-slate-800">
                    Scan dengan aplikasi e-wallet atau mobile banking
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    BCA Mobile, Livin Mandiri, GoPay, OVO, Dana, ShopeePay
                  </p>
                </div>
              ) : (
                <div className="rounded-md border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Nomor virtual account
                      </p>
                      <p className="mt-1 font-mono text-base font-medium tracking-wide text-slate-900">
                        {virtualAccount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(virtualAccount)}
                      className="btn btn-secondary btn-sm"
                    >
                      <Copy className="h-3 w-3" />
                      {copied ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    Nama penerima <span className="font-medium text-slate-700">SuryaTrip Travel Sandbox</span>
                  </p>
                </div>
              )}

              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                  <Sparkles className="h-3.5 w-3.5 text-slate-500" />
                  Simulator pembayaran
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Di mode pengembangan, tombol ini memicu verifikasi webhook instan
                  tanpa transfer sungguhan.
                </p>
                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  disabled={simulating || loading}
                  className="btn btn-primary mt-3 w-full"
                >
                  {simulating ? (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      Simulasikan pembayaran berhasil
                      <ArrowRight className="h-3 w-3" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
