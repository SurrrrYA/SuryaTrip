import React, { useEffect, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { api } from '../api/client';

export default function DestinationsView({ onSelectDestination }) {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.getDestinations();
        setDestinations(res.data || []);
      } catch (err) {
        console.error('Error fetching destinations:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="container py-10 sm:py-12">
      <header className="max-w-2xl">
        <p className="eyebrow">Wisata Indonesia</p>
        <h1 className="mt-2 text-h1">Pilih kawasan, lalu lihat paketnya</h1>
        <p className="mt-2 text-body-sm">
          Enam kawasan yang kami kelola langsung bersama operator dan pemandu lokal.
        </p>
      </header>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-lg bg-slate-200 animate-pulse-soft" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d) => (
            <article
              key={d.id}
              onClick={() => onSelectDestination(d.slug)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDestination(d.slug);
                }
              }}
              role="button"
              tabIndex={0}
              className="group card card-interactive flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[3/2] overflow-hidden bg-slate-100">
                <img
                  src={d.image_url}
                  alt={d.name}
                  className="img-cover img-zoom"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <span className="badge badge-white absolute left-3 top-3">
                  <MapPin className="h-3 w-3" />
                  {d.location}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-emerald-700">
                    {d.name}
                  </h2>
                  <span className="shrink-0 text-[11px] text-slate-500">
                    {d.packages_count || 0} paket
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-3">
                  {d.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-emerald-700">
                  <span>Lihat paket di {d.name.split('&')[0]}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
