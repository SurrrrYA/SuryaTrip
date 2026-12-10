import React, { useEffect, useState } from 'react';
import { Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import PackageCard from '../components/PackageCard';

export default function CatalogView({ initialFilters = {}, onSelectPackage }) {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });

  const [keyword, setKeyword] = useState(initialFilters.q || '');
  const [destinationSlug, setDestinationSlug] = useState(initialFilters.destination || '');
  const [duration, setDuration] = useState('');
  const [sort, setSort] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchDestinations() {
      try {
        const res = await api.getDestinations();
        setDestinations(res.data || []);
      } catch (err) {
        console.error('Error fetching destinations:', err);
      }
    }
    fetchDestinations();
  }, []);

  useEffect(() => {
    async function fetchPackages() {
      setLoading(true);
      try {
        const params = { page: currentPage, sort };
        if (keyword.trim()) params.q = keyword.trim();
        if (destinationSlug) params.destination = destinationSlug;
        if (duration) params.duration = duration;

        const res = await api.getPackages(params);
        setPackages(res.data || []);
        setPagination({
          current_page: res.current_page || 1,
          last_page: res.last_page || 1,
          total: res.total || 0,
        });
      } catch (err) {
        console.error('Error loading packages:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchPackages();
  }, [keyword, destinationSlug, duration, sort, currentPage]);

  const resetFilters = () => {
    setKeyword('');
    setDestinationSlug('');
    setDuration('');
    setSort('newest');
    setCurrentPage(1);
  };

  const activeDestination = destinations.find((d) => d.slug === destinationSlug);

  return (
    <div className="container py-10 sm:py-12">
      <header className="max-w-2xl border-b border-slate-200 pb-6">
        <p className="eyebrow">Katalog wisata</p>
        <h1 className="mt-2 text-h1">Cari paket sesuai cara kamu traveling</h1>
        <p className="mt-2 text-body-sm">
          Saring berdasarkan destinasi, durasi, dan urutan harga.
          Semua jadwal memakai kuota yang diperbarui di server.
        </p>
      </header>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <div className="card p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Filter</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="label" htmlFor="catalog-keyword">Kata kunci</label>
                <div className="relative">
                  <Search className="input-icon" />
                  <input
                    id="catalog-keyword"
                    type="text"
                    placeholder="Nama paket atau pulau"
                    value={keyword}
                    onChange={(e) => {
                      setKeyword(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="input pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="catalog-destination">Destinasi</label>
                <select
                  id="catalog-destination"
                  value={destinationSlug}
                  onChange={(e) => {
                    setDestinationSlug(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="input select"
                >
                  <option value="">Semua destinasi</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <p className="label">Durasi</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Semua', val: '' },
                    { label: '1–2 hari', val: '2' },
                    { label: '3 hari', val: '3' },
                    { label: '4+ hari', val: '4' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setDuration(item.val);
                        setCurrentPage(1);
                      }}
                      className={`rounded-md border px-2 py-2 text-xs transition-colors ${
                        duration === item.val
                          ? 'border-emerald-700 bg-emerald-50 font-medium text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label" htmlFor="catalog-sort">Urutkan</label>
                <select
                  id="catalog-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="input select"
                >
                  <option value="newest">Paling baru</option>
                  <option value="price_asc">Harga terendah</option>
                  <option value="price_desc">Harga tertinggi</option>
                  <option value="duration_asc">Durasi singkat</option>
                  <option value="duration_desc">Durasi panjang</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        <main className="space-y-5 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
            <span>
              <strong className="font-medium text-slate-900">{pagination.total}</strong> paket tersedia
            </span>
            {activeDestination && (
              <span className="badge badge-emerald">{activeDestination.name}</span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 rounded-lg bg-slate-200 animate-pulse-soft" />
              ))}
            </div>
          ) : packages.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} onSelect={onSelectPackage} />
                ))}
              </div>

              {pagination.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="btn btn-secondary btn-sm"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Sebelumnya
                  </button>
                  <span className="px-3 text-xs text-slate-500">
                    {pagination.current_page} / {pagination.last_page}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(pagination.last_page, p + 1))}
                    disabled={currentPage === pagination.last_page}
                    className="btn btn-secondary btn-sm"
                  >
                    Berikutnya
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="card px-6 py-12 text-center">
              <Search className="mx-auto h-6 w-6 text-slate-300" />
              <h2 className="mt-3 text-sm font-semibold text-slate-900">Paket tidak ditemukan</h2>
              <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                Tidak ada paket yang cocok dengan filter saat ini.
              </p>
              <button onClick={resetFilters} className="btn btn-primary btn-sm mt-4">
                Hapus filter
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
