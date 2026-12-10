import React, { useEffect, useState } from 'react';
import { X, Users, Check, AlertCircle, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { formatRupiah, formatDate } from '../utils/format';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BookingModal({ isOpen, onClose, tourPackage, onBookingSuccess, openAuthModal }) {
  const { user, isAuthenticated } = useAuth();

  const [step, setStep] = useState(1);
  const [selectedDepartureId, setSelectedDepartureId] = useState(
    tourPackage?.departures?.length > 0 ? tourPackage.departures[0].id : null
  );
  const [participantsCount, setParticipantsCount] = useState(1);
  const [participants, setParticipants] = useState([
    {
      full_name: user?.name || '',
      contact: user?.phone || '',
      identity_number: '',
      special_requirements: '',
    },
  ]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // The modal is mounted before a package is selected; reset its state each time it opens.
  useEffect(() => {
    if (!isOpen || !tourPackage) return;

    setStep(1);
    setSelectedDepartureId(tourPackage.departures?.[0]?.id ?? null);
    setParticipantsCount(1);
    setParticipants([
      {
        full_name: user?.name || '',
        contact: user?.phone || '',
        identity_number: '',
        special_requirements: '',
      },
    ]);
    setNotes('');
    setError(null);
    setLoading(false);
  }, [isOpen, tourPackage, user]);

  if (!isOpen || !tourPackage) return null;

  const selectedDeparture = tourPackage.departures?.find((d) => d.id === Number(selectedDepartureId));
  const unitPrice = selectedDeparture ? selectedDeparture.price_per_person : tourPackage.base_price;
  const totalEstimated = unitPrice * participantsCount;

  const handleCountChange = (count) => {
    const newCount = Math.max(1, Math.min(count, selectedDeparture?.remaining_seats || 10));
    setParticipantsCount(newCount);

    const current = [...participants];
    if (newCount > current.length) {
      for (let i = current.length; i < newCount; i++) {
        current.push({
          full_name: '',
          contact: '',
          identity_number: '',
          special_requirements: '',
        });
      }
    } else {
      current.splice(newCount);
    }
    setParticipants(current);
  };

  const handleParticipantChange = (index, field, value) => {
    const updated = [...participants];
    updated[index][field] = value;
    setParticipants(updated);
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }

    if (!selectedDeparture) {
      setError('Silakan pilih jadwal keberangkatan.');
      return;
    }

    for (let i = 0; i < participants.length; i++) {
      if (!participants[i].full_name.trim()) {
        setError(`Nama peserta #${i + 1} wajib diisi.`);
        setStep(2);
        return;
      }
    }

    setError(null);
    setLoading(true);

    try {
      const res = await api.createBooking({
        departure_id: selectedDeparture.id,
        participants,
        notes,
      });

      onClose();
      if (onBookingSuccess) onBookingSuccess(res.data);
    } catch (err) {
      setError(err.message || 'Gagal membuat pemesanan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="card relative w-full max-w-2xl overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Reservasi · langkah {step} dari 3</p>
              <h2 className="mt-1.5 truncate text-base font-semibold text-slate-900">
                {tourPackage.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {tourPackage.destination?.name}
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {[
              { n: 1, label: 'Jadwal' },
              { n: 2, label: 'Peserta' },
              { n: 3, label: 'Ringkasan' },
            ].map((item) => (
              <button
                key={item.n}
                onClick={() => setStep(item.n)}
                className={`rounded-md border px-2 py-1.5 text-xs transition-colors ${
                  step === item.n
                    ? 'border-slate-900 bg-slate-900 font-medium text-white'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                }`}
              >
                {item.n}. {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5">
          {error && (
            <div className="mb-3 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!isAuthenticated && (
            <div className="mb-3 flex flex-col justify-between gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 sm:flex-row sm:items-center">
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Masuk akun dulu untuk melanjutkan reservasi.
              </span>
              <button
                onClick={() => openAuthModal('login')}
                className="btn btn-primary btn-sm shrink-0"
              >
                Masuk
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <p className="label">Pilih tanggal keberangkatan</p>
                {tourPackage.departures?.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {tourPackage.departures.map((dep) => {
                      const isSelected = selectedDepartureId === dep.id;
                      const isFull = dep.remaining_seats <= 0;
                      return (
                        <button
                          key={dep.id}
                          type="button"
                          disabled={isFull}
                          onClick={() => setSelectedDepartureId(dep.id)}
                          className={`rounded-md border p-3.5 text-left transition-colors ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-50'
                              : isFull
                              ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-900">
                              {formatDate(dep.departure_date)}
                            </span>
                            {isSelected && <Check className="h-3.5 w-3.5 text-emerald-700" />}
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                            <span>Harga / orang</span>
                            <span className="font-medium text-slate-800">
                              {formatRupiah(dep.price_per_person)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between border-t border-slate-200 pt-1.5 text-[10px] text-slate-500">
                            <span>Sisa kuota</span>
                            <span className={dep.remaining_seats <= 3 ? 'font-medium text-rose-600' : 'font-medium text-emerald-700'}>
                              {dep.remaining_seats} kursi
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    Belum ada jadwal untuk paket ini.
                  </p>
                )}
              </div>

              <div>
                <p className="label">Jumlah peserta</p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCountChange(participantsCount - 1)}
                    disabled={participantsCount <= 1}
                    className="btn btn-secondary h-9 w-9 p-0"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-base font-semibold text-slate-900">
                    {participantsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCountChange(participantsCount + 1)}
                    disabled={participantsCount >= (selectedDeparture?.remaining_seats || 10)}
                    className="btn btn-secondary h-9 w-9 p-0"
                  >
                    +
                  </button>
                  <span className="text-xs text-slate-500">
                    Maksimal {selectedDeparture?.remaining_seats || 0} orang
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-slate-500">Estimasi total</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {formatRupiah(totalEstimated)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn btn-primary"
                >
                  Isi data peserta
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Lengkapi data untuk {participantsCount} peserta.
              </p>

              {participants.map((p, idx) => (
                <div key={idx} className="rounded-md border border-slate-200 p-4">
                  <p className="flex items-center gap-1.5 border-b border-slate-100 pb-2 text-xs font-medium text-slate-800">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    Peserta #{idx + 1}
                    {idx === 0 && <span className="font-normal text-slate-500">· pemesan utama</span>}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label label-required">Nama sesuai KTP / paspor</label>
                      <input
                        type="text"
                        required
                        placeholder="Budi Santoso"
                        value={p.full_name}
                        onChange={(e) => handleParticipantChange(idx, 'full_name', e.target.value)}
                        className="input input-sm"
                      />
                    </div>

                    <div>
                      <label className="label">Nomor WhatsApp</label>
                      <input
                        type="text"
                        placeholder="08123456789"
                        value={p.contact}
                        onChange={(e) => handleParticipantChange(idx, 'contact', e.target.value)}
                        className="input input-sm"
                      />
                    </div>

                    <div>
                      <label className="label">NIK (opsional)</label>
                      <input
                        type="text"
                        placeholder="16 digit"
                        value={p.identity_number}
                        onChange={(e) => handleParticipantChange(idx, 'identity_number', e.target.value)}
                        className="input input-sm"
                      />
                    </div>

                    <div>
                      <label className="label">Catatan khusus</label>
                      <input
                        type="text"
                        placeholder="Vegetarian, alergi seafood, dll."
                        value={p.special_requirements}
                        onChange={(e) => handleParticipantChange(idx, 'special_requirements', e.target.value)}
                        className="input input-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div>
                <label className="label" htmlFor="booking-notes">Catatan untuk operator</label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  placeholder="Penjemputan bandara, permintaan khusus, dll."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input input-sm"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setStep(1)} className="btn btn-secondary btn-sm">
                  Kembali
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn btn-primary btn-sm">
                  Tinjau
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Ringkasan
                </h3>
                <dl className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Paket</dt>
                    <dd className="text-right font-medium text-slate-900">{tourPackage.name}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Tanggal</dt>
                    <dd className="font-medium text-slate-900">{formatDate(selectedDeparture?.departure_date)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Durasi</dt>
                    <dd className="font-medium text-slate-900">{tourPackage.duration_days} hari</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Peserta</dt>
                    <dd className="font-medium text-slate-900">{participantsCount} orang</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Meeting point</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {tourPackage.meeting_point || 'Dikonfirmasi operator'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-md border border-slate-200 p-4 text-xs">
                <div className="flex justify-between gap-4 text-slate-600">
                  <span>Harga per peserta</span>
                  <span>{formatRupiah(unitPrice)}</span>
                </div>
                <div className="mt-1 flex justify-between gap-4 text-slate-600">
                  <span>Jumlah peserta</span>
                  <span>× {participantsCount}</span>
                </div>
                <div className="mt-2 flex justify-between gap-4 border-t border-slate-100 pt-2 text-sm font-semibold text-slate-900">
                  <span>Total</span>
                  <span>{formatRupiah(totalEstimated)}</span>
                </div>
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
                <p className="flex items-center gap-1.5 font-medium text-slate-700">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  Kuota ditahan 2 jam setelah kode booking terbit.
                </p>
                <p className="mt-1">
                  Pembayaran memakai simulator QRIS atau virtual account sandbox.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setStep(2)} className="btn btn-secondary btn-sm">
                  Ubah data
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn btn-primary btn-sm"
                >
                  {loading ? (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      Konfirmasi & buat booking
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
