import React from 'react';
import {
  BarChart3,
  Package,
  MapPin,
  Calendar,
  ClipboardList,
  TrendingUp,
  ArrowLeft,
  Shield,
} from 'lucide-react';

export default function AdminLayout({ activeTab, onTabChange, onExitAdmin, children }) {
  const tabs = [
    { key: 'overview', label: 'Ringkasan', icon: BarChart3 },
    { key: 'packages', label: 'Paket wisata', icon: Package },
    { key: 'destinations', label: 'Destinasi', icon: MapPin },
    { key: 'departures', label: 'Jadwal & kuota', icon: Calendar },
    { key: 'bookings', label: 'Booking', icon: ClipboardList },
    { key: 'reports', label: 'Laporan', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="container">
          <div className="flex h-14 items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600">
                <Shield className="h-4 w-4" />
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">SuryaTrip Admin</span>
                <span className="hidden rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-400 sm:inline">
                  Single operator
                </span>
              </div>
            </div>

            <button onClick={onExitAdmin} className="btn btn-secondary btn-sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Web publik
            </button>
          </div>

          <div className="flex gap-1 overflow-x-auto border-t border-slate-800/80 py-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => onTabChange(tab.key)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs transition-colors ${
                    isActive
                      ? 'bg-white font-medium text-slate-950'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="container py-6">{children}</main>
    </div>
  );
}
