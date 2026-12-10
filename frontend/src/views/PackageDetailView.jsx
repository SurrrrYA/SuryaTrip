import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api/client';
import { formatRupiah, formatDate } from '../utils/format';

export default function PackageDetailView({ slug, onBack, onBookNow }) {
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    async function fetchPackageDetail() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getPackage(slug);
        const data = res.data;
        setPkg(data);
        if (data.images?.length > 0) {
          setActiveImage(data.images[0].image_path);
        }
      } catch (err) {
        setError(err.message || 'Paket wisata tidak ditemukan.');
      } finally {
        setLoading(false);
      }
    }

    if (slug) fetchPackageDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-16 text-center">
        <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
        <p className="text-xs text-slate-500">Memuat detail paket...</p>
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="container-narrow py-20 text-center">
        <h1 className="text-h2">Paket tidak ditemukan</h1>
        <p className="mt-2 text-sm text-slate-500">
          {error || 'Paket ini mungkin tidak aktif atau sudah diarsipkan.'}
        </p>
        <button onClick={onBack} className="btn btn-secondary mt-5">
          Kembali ke katalog
        </button>
      </div>
    );
  }

  const primaryImage =
    activeImage ||
    pkg.images?.[0]?.image_path ||
    'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1200&q=80';
  const availableDepartures = pkg.departures || [];

  return (
    <div className="container py-8 sm:py-10">
      <button onClick={onBack} className="btn btn-ghost -ml-2 text-slate-500">
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke katalog
      </button>

      <header className="mt-5 border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {pkg.destination && (
            <span className="badge badge-emerald">
              <MapPin className="h-3 w-3" />
              {pkg.destination.name}
            </span>
          )}
          <span className="badge badge-slate">
            <Clock className="h-3 w-3" />
            {pkg.duration_days} hari · {Math.max(0, pkg.duration_days - 1)} malam
          </span>
          <span className="badge badge-amber">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            {pkg.rating_summary?.average || 5.0} · {pkg.rating_summary?.count || 0} ulasan
          </span>
        </div>

        <h1 className="mt-3 text-h1">{pkg.name}</h1>
        <p className="mt-2 text-sm text-slate-500">
          Meeting point:{' '}
          <span className="font-medium text-slate-800">
            {pkg.meeting_point || 'Dikonfirmasi saat pemesanan'}
          </span>
        </p>
      </header>

      {/* Gallery */}
      <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:col-span-9">
          <img src={primaryImage} alt={pkg.name} className="h-full w-full object-cover" />
        </div>

        <div className="flex gap-2 overflow-x-auto lg:col-span-3 lg:flex-col lg:overflow-visible">
          {pkg.images && pkg.images.length > 0 ? (
            pkg.images.slice(0, 4).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(img.image_path)}
                className={`aspect-[16/9] min-w-[100px] flex-1 overflow-hidden rounded-md border-2 transition-colors ${
                  activeImage === img.image_path
                    ? 'border-emerald-700'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={img.image_path}
                  alt={img.alt_text || pkg.name}
                  className="h-full w-full object-cover"
                />
              </button>
            ))
          ) : (
            <p className="p-4 text-xs text-slate-400">Tidak ada foto tambahan.</p>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main content */}
        <div className="space-y-8 lg:col-span-8">
          <section>
            <h2 className="text-h3">Tentang perjalanan ini</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {pkg.description}
            </p>
          </section>

          {pkg.highlights && pkg.highlights.length > 0 && (
            <section className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-5">
              <h2 className="text-sm font-semibold text-emerald-900">Sorotan utama</h2>
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {pkg.highlights.map((hl, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Tabs */}
          <section>
            <div className="flex gap-5 overflow-x-auto border-b border-slate-200 text-sm">
              {[
                { key: 'itinerary', label: 'Rencana perjalanan' },
                { key: 'inclusions', label: 'Fasilitas' },
                { key: 'reviews', label: `Ulasan (${pkg.reviews?.length || 0})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`whitespace-nowrap border-b-2 pb-2.5 transition-colors ${
                    activeTab === tab.key
                      ? 'border-emerald-700 font-medium text-emerald-800'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'itinerary' && (
              <div className="mt-5 space-y-3">
                {pkg.itineraries && pkg.itineraries.length > 0 ? (
                  pkg.itineraries.map((item) => (
                    <article key={item.id} className="card relative p-4 pl-11">
                      <span className="absolute left-3.5 top-4 flex h-5 w-5 items-center justify-center rounded-md bg-slate-900 text-[10px] font-medium text-white">
                        {item.day_number}
                      </span>
                      <h3 className="text-sm font-medium text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </article>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">Jadwal harian sedang disusun operator.</p>
                )}
              </div>
            )}

            {activeTab === 'inclusions' && (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="card p-5">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Termasuk
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {pkg.inclusions?.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-600" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card p-5">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-800">
                    <XCircle className="h-3.5 w-3.5" />
                    Tidak termasuk
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {pkg.exclusions?.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="mt-5 space-y-3">
                {pkg.reviews && pkg.reviews.length > 0 ? (
                  pkg.reviews.map((rev) => (
                    <article key={rev.id} className="card p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-slate-900">
                          {rev.user?.name || 'Wisatawan SuryaTrip'}
                        </span>
                        <span className="flex gap-0.5 text-amber-500">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-amber-500" />
                          ))}
                        </span>
                      </div>
                      <p className="mt-2 text-xs italic leading-relaxed text-slate-600">
                        “{rev.comment}”
                      </p>
                      <p className="mt-2 text-[10px] text-slate-400">{formatDate(rev.created_at)}</p>
                    </article>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">Belum ada ulasan untuk paket ini.</p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Booking card */}
        <aside className="lg:col-span-4">
          <div className="card sticky top-20 p-5">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">Harga paket</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatRupiah(pkg.base_price)}
              <span className="ml-1 text-xs font-normal text-slate-500">/ orang</span>
            </p>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <h2 className="text-xs font-medium text-slate-800">Jadwal terdekat</h2>

              {availableDepartures.length > 0 ? (
                <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
                  {availableDepartures.map((dep) => (
                    <div
                      key={dep.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{formatDate(dep.departure_date)}</p>
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          {formatRupiah(dep.price_per_person)} / orang
                        </p>
                      </div>
                      <span
                        className={`badge ${
                          dep.remaining_seats <= 3 ? 'badge-rose' : 'badge-emerald'
                        }`}
                      >
                        Sisa {dep.remaining_seats}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  Semua jadwal sedang penuh atau ditutup.
                </p>
              )}
            </div>

            <button
              onClick={() => onBookNow(pkg)}
              disabled={availableDepartures.length === 0}
              className="btn btn-primary mt-5 w-full py-3"
            >
              Pesan paket
            </button>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
              <p className="flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                Kuota diperiksa ulang saat reservasi dibuat.
              </p>
              <p className="flex items-start gap-1.5">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                Batas pembayaran 2 jam setelah kode booking terbit.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
