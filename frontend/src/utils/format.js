/**
 * Formatting and Helper Utilities for TripNusa
 */

export function formatRupiah(amount) {
  if (amount === undefined || amount === null) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDuration(days) {
  if (!days) return '1 Hari';
  const nights = Math.max(0, days - 1);
  return `${days}H${nights}M (${days} Hari ${nights} Malam)`;
}

export function getBookingStatusInfo(status) {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'Menunggu Pembayaran',
        bg: 'bg-amber-50 text-amber-700 border-amber-200',
        dot: 'bg-amber-500',
      };
    case 'confirmed':
      return {
        label: 'Terkonfirmasi (Lunas)',
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
      };
    case 'completed':
      return {
        label: 'Perjalanan Selesai',
        bg: 'bg-blue-50 text-blue-700 border-blue-200',
        dot: 'bg-blue-500',
      };
    case 'cancelled':
      return {
        label: 'Dibatalkan',
        bg: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
      };
    case 'expired':
      return {
        label: 'Kedaluwarsa',
        bg: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
      };
    default:
      return {
        label: status,
        bg: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
      };
  }
}

export function getPaymentStatusInfo(status) {
  switch (status) {
    case 'pending':
      return {
        label: 'Menunggu Bayar',
        bg: 'bg-amber-100 text-amber-800',
      };
    case 'paid':
      return {
        label: 'Lunas',
        bg: 'bg-emerald-100 text-emerald-800',
      };
    case 'failed':
      return {
        label: 'Gagal',
        bg: 'bg-rose-100 text-rose-800',
      };
    case 'expired':
      return {
        label: 'Kedaluwarsa',
        bg: 'bg-slate-100 text-slate-800',
      };
    default:
      return {
        label: status || 'Belum Ada',
        bg: 'bg-slate-100 text-slate-800',
      };
  }
}
