import React, { useEffect, useState } from 'react';
import { Search, MapPin, ArrowRight, Star } from 'lucide-react';
import { api } from '../api/client';
import PackageCard from '../components/PackageCard';

export default function HomeView({ onNavigate, onSelectPackage }) {
  const [destinations, setDestinations] = useState([]);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedDest, setSelectedDest] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [destRes, featRes] = await Promise.all([
          api.getDestinations(),
          api.getFeaturedPackages(),
        ]);
        setDestinations(destRes.data || []);
        setFeaturedPackages(featRes.data || []);
      } catch (err) {
        console.error('Failed loading homepage data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onNavigate('catalog', {
      q: searchKeyword,
      destination: selectedDest,
    });
  };

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="container pt-6">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="grid lg:grid-cols-2">
            <div className="flex min-w-0 flex-col justify-center bg-slate-950 p-7 text-white sm:p-10 lg:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                SuryaTrip · Indonesia
              </p>

              <h1 className="mt-4 text-balance text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
                Perjalanan Nusantara,
                <br />
                tanpa drama overbooking.
              </h1>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Paket sailing Komodo, Raja Ampat, Bromo, dan Bali dengan jadwal yang jelas,
                kuota nyata, dan harga transparan.
              </p>

              <div className="mt-8 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 border-t border-slate-800 pt-5 text-xs sm:grid-cols-3">
                <div className="min-w-0">
                  <p className="font-medium text-white">Jadwal pasti</p>
                  <p className="mt-1 text-slate-400">Tanpa overbooking</p>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-white">Kuota nyata</p>
                  <p className="mt-1 text-slate-400">Update real-time</p>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-white">Harga jelas</p>
                  <p className="mt-1 text-slate-400">Tanpa biaya siluman</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <button
                  onClick={() => onNavigate('catalog')}
                  className="btn bg-white px-4 py-2.5 text-slate-950 hover:bg-slate-100"
                >
                  Lihat semua paket
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onNavigate('destinations')}
                  className="btn border border-slate-700 px-4 py-2.5 text-slate-200 hover:bg-slate-900"
                >
                  Jelajahi destinasi
                </button>
              </div>
            </div>

            <div className="relative min-h-[260px] min-w-0 bg-slate-100 sm:min-h-[340px] lg:min-h-[440px]">
              <img
                src="https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1600&q=85"
                alt="Pulau Padar, Labuan Bajo"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 border border-slate-200 bg-white px-3 py-2">
                <p className="text-xs font-medium text-slate-900">Labuan Bajo, Nusa Tenggara Timur</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Sailing Phinisi · 3D2N</p>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <form onSubmit={handleSearchSubmit} className="card mt-4 p-3 sm:p-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="label" htmlFor="home-search">Cari paket</label>
              <div className="relative">
                <Search className="input-icon" />
                <input
                  id="home-search"
                  type="text"
                  placeholder="Sailing Komodo, Bromo, Nusa Penida..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="input pl-9"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="label" htmlFor="home-destination">Destinasi</label>
              <div className="relative">
                <MapPin className="input-icon" />
                <select
                  id="home-destination"
                  value={selectedDest}
                  onChange={(e) => setSelectedDest(e.target.value)}
                  className="input select pl-9"
                >
                  <option value="">Semua destinasi</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-3">
              <span className="label hidden sm:block">&nbsp;</span>
              <button type="submit" className="btn btn-primary h-[42px] w-full">
                Cari paket
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Paling dicari:</span>
          {['Labuan Bajo', 'Raja Ampat', 'Nusa Penida', 'Bromo'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onNavigate('catalog', { q: tag })}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="container section">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Eksplorasi wilayah</p>
            <h2 className="mt-2 text-h2">Destinasi unggulan</h2>
            <p className="mt-2 max-w-xl text-body-sm">
              Dari karang laut timur hingga lanskap vulkanik Jawa. Pilih kawasan,
              lalu lihat paket yang tersedia.
            </p>
          </div>
          <button
            onClick={() => onNavigate('destinations')}
            className="btn btn-ghost self-start text-emerald-700 hover:text-emerald-800 sm:self-auto"
          >
            Lihat semua destinasi
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {destinations.map((dest) => (
            <button
              key={dest.id}
              onClick={() => onNavigate('catalog', { destination: dest.slug })}
              className="group card card-interactive overflow-hidden text-left"
            >
              <div className="aspect-[4/5] overflow-hidden bg-slate-100">
                <img
                  src={dest.image_url}
                  alt={dest.name}
                  className="img-cover img-zoom"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=800&q=80';
                  }}
                />
              </div>
              <div className="p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  {dest.location}
                </p>
                <h3 className="mt-1 truncate text-sm font-medium text-slate-900 transition-colors group-hover:text-emerald-700">
                  {dest.name.split('&')[0]}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {dest.packages_count || 0} paket wisata
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="container section">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Pilihan editor</p>
              <h2 className="mt-2 text-h2">Paket yang paling diminati</h2>
              <p className="mt-2 max-w-xl text-body-sm">
                Paket dengan ulasan terbaik, jadwal rutin, dan fasilitas lengkap.
              </p>
            </div>
            <button
              onClick={() => onNavigate('catalog')}
              className="btn btn-ghost self-start text-emerald-700 hover:text-emerald-800 sm:self-auto"
            >
              Jelajahi seluruh paket
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {loading ? (
            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-72 rounded-lg bg-slate-200 animate-pulse-soft" />
              ))}
            </div>
          ) : (
            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {featuredPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} onSelect={onSelectPackage} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TRUST */}
      <section className="container section">
        <div className="max-w-2xl">
          <p className="eyebrow">Standar SuryaTrip</p>
          <h2 className="mt-2 text-h2">Hal yang kami jaga</h2>
          <p className="mt-2 text-body-sm">
            Tiga hal sederhana yang membuat perjalanan lebih tenang.
          </p>
        </div>

        <div className="mt-8 grid border-y border-slate-200 md:grid-cols-3 md:divide-x md:divide-slate-200">
          <div className="py-6 md:px-6 md:first:pl-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">Kuota yang benar-benar dikunci</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Kursi ditahan di server saat reservasi dibuat. Tidak ada tiket dobel
              atau pembatalan sepihak.
            </p>
          </div>

          <div className="border-t border-slate-200 py-6 md:border-t-0 md:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 7h6m-6 4h6m-6 4h4M5 3h14a2 2 0 012 2v14l-4-2-4 2-4-2-4 2V5a2 2 0 012-2z" />
              </svg>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">Rincian biaya terbuka</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Harga dihitung di server. Makan, akomodasi, tiket objek wisata,
              dan alat snorkeling tertulis jelas.
            </p>
          </div>

          <div className="border-t border-slate-200 py-6 md:border-t-0 md:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">Pemandu lokal berlisensi</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Ranger dan guide yang memahami alam, adat setempat, dan protokol
              keselamatan di darat maupun laut.
            </p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="container section">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Cerita wisatawan</p>
              <h2 className="mt-2 text-h2">Catatan dari perjalanan</h2>
            </div>
            <p className="max-w-sm text-body-sm">
              Ulasan dari tamu yang sudah berangkat bersama SuryaTrip.
            </p>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <figure className="card p-6">
              <div className="flex gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                “Kapal Phinisi-nya nyaman, makanan disajikan hangat tiga kali sehari.
                Sunset di Pulau Padar benar-benar magis. Booking-nya jelas dan
                konfirmasinya cepat.”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-700">
                  BS
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-900">Budi Santoso</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Sailing Komodo 3D2N</p>
                </div>
              </figcaption>
            </figure>

            <figure className="card p-6">
              <div className="flex gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                “Snorkeling di Manta Bay ketemu ikan pari raksasa berenang dekat kami.
                Pemandunya tanggap dan hasil fotonya bagus. Puas dengan pelayanannya.”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-700">
                  SR
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-900">Siti Rahma</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Nusa Penida & Manta Bay</p>
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container section-sm">
        <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-h3">Belum menentukan tujuan?</h2>
            <p className="mt-1 text-body-sm">
              Mulai dari katalog, lalu saring sesuai tanggal dan durasi yang cocok.
            </p>
          </div>
          <button onClick={() => onNavigate('catalog')} className="btn btn-primary">
            Cari paket sekarang
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
