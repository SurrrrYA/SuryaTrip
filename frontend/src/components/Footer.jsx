import React from 'react';
import { Compass, CreditCard, Users, Headphones, ShieldCheck } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="container">
        <div className="grid gap-6 border-b border-slate-800 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <h4 className="text-sm font-medium text-white">Pasti berangkat</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                Jadwal pasti dan kuota transparan tanpa overbooking.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <h4 className="text-sm font-medium text-white">Pembayaran aman</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                QRIS dan virtual account sandbox terverifikasi seketika.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <h4 className="text-sm font-medium text-white">Pemandu lokal</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                Ranger dan guide berlisensi yang memahami alam nusantara.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <h4 className="text-sm font-medium text-white">Siaga 24/7</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                Konsultasi perjalanan dan bantuan darurat setiap hari.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-8 py-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white">
                <Compass className="h-4 w-4" />
              </span>
              <span className="text-lg font-semibold text-white">SuryaTrip</span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              Platform pemesanan travel dan tour operator di Indonesia.
              Menghubungkan destinasi nusantara dengan proses booking yang jelas.
            </p>
            <div className="mt-4 space-y-1 text-xs text-slate-500">
              <p>Menara Palma Lt. 12, Kuningan, Jakarta Selatan</p>
              <p>
                <a href="mailto:halo@suryatrip.com" className="text-emerald-400 hover:underline">
                  halo@suryatrip.com
                </a>
                {' · '}
                WhatsApp +62 812-3456-7890
              </p>
            </div>
          </div>

          <div>
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Destinasi
            </h5>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
              <li><button onClick={() => onNavigate('catalog', { destination: 'labuan-bajo' })} className="hover:text-white">Labuan Bajo</button></li>
              <li><button onClick={() => onNavigate('catalog', { destination: 'raja-ampat' })} className="hover:text-white">Raja Ampat</button></li>
              <li><button onClick={() => onNavigate('catalog', { destination: 'bali-nusa-penida' })} className="hover:text-white">Nusa Penida</button></li>
              <li><button onClick={() => onNavigate('catalog', { destination: 'bromo-ijen' })} className="hover:text-white">Bromo & Ijen</button></li>
              <li><button onClick={() => onNavigate('catalog', { destination: 'yogyakarta' })} className="hover:text-white">Yogyakarta</button></li>
            </ul>
          </div>

          <div>
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Navigasi
            </h5>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
              <li><button onClick={() => onNavigate('home')} className="hover:text-white">Beranda</button></li>
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-white">Semua paket</button></li>
              <li><button onClick={() => onNavigate('destinations')} className="hover:text-white">Destinasi</button></li>
              <li><button onClick={() => onNavigate('my-bookings')} className="hover:text-white">Cek booking</button></li>
            </ul>
          </div>

          <div>
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Status sistem
            </h5>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Mode sandbox MVP. Pembayaran berjalan melalui simulator QRIS dan
              virtual account.
            </p>
            <div className="mt-3 border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
              <span className="font-medium text-emerald-400">v1.0</span>
              {' · '}
              Siap untuk adapter Midtrans / Xendit.
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-800 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SuryaTrip. Seluruh hak cipta dilindungi.</p>
          <p>Dibuat untuk pengelolaan travel di Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
