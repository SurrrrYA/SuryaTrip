import React from 'react';
import { Clock, Star, ArrowRight } from 'lucide-react';
import { formatRupiah } from '../utils/format';

export default function PackageCard({ pkg, onSelect }) {
  const imageUrl =
    pkg.primary_image?.image_path ||
    pkg.images?.[0]?.image_path ||
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';

  return (
    <article
      onClick={() => onSelect(pkg.slug)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(pkg.slug);
        }
      }}
      role="button"
      tabIndex={0}
      className="group card card-interactive flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={imageUrl}
          alt={pkg.name}
          className="img-cover img-zoom"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
          }}
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {pkg.destination && (
            <span className="badge badge-white">
              {pkg.destination.name.split('&')[0]}
            </span>
          )}
          {pkg.featured && (
            <span className="badge badge-emerald">Pilihan utama</span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {pkg.duration_days} hari {Math.max(0, pkg.duration_days - 1)} malam
          </span>
          <span className="inline-flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            5.0
          </span>
        </div>

        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700 line-clamp-2">
          {pkg.name}
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 line-clamp-2">
          {pkg.description}
        </p>

        {pkg.highlights && pkg.highlights.length > 0 && (
          <ul className="mt-3 space-y-1">
            {pkg.highlights.slice(0, 2).map((hl, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                <span className="shrink-0 text-slate-400">•</span>
                <span className="truncate">{hl}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Mulai dari</p>
            <p className="mt-0.5 text-lg font-semibold text-slate-900">
              {formatRupiah(pkg.base_price)}
              <span className="ml-1 text-[10px] font-normal text-slate-500">/ orang</span>
            </p>
          </div>

          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors group-hover:border-emerald-200 group-hover:text-emerald-700">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
