import React, { useState } from 'react';
import { Compass, LogOut, Menu, X, Shield, Calendar, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onNavigate, currentView, openAuthModal }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleNav = (view, payload = null) => {
    onNavigate(view, payload);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const links = [
    { key: 'home', label: 'Beranda' },
    { key: 'catalog', label: 'Katalog paket' },
    { key: 'destinations', label: 'Destinasi' },
    ...(isAuthenticated ? [{ key: 'my-bookings', label: 'Pemesanan saya' }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="container">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-white">
              <Compass className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-lg font-semibold leading-tight tracking-tight text-slate-950">
                SuryaTrip
              </span>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Travel & tour Indonesia
              </span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <button
                key={link.key}
                onClick={() => handleNav(link.key)}
                className={`flex h-16 items-center border-b-2 px-3 text-sm transition-colors ${
                  currentView === link.key
                    ? 'border-emerald-700 font-medium text-emerald-800'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Desktop account */}
          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-left transition-colors hover:border-slate-300"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-700">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                  <span className="text-xs">
                    <span className="block font-medium leading-tight text-slate-900">
                      {user?.name?.split(' ')[0]}
                    </span>
                    <span className="block text-[10px] capitalize text-slate-500">
                      {user?.role}
                    </span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-sm">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="text-[11px] text-slate-500">Masuk sebagai</p>
                      <p className="truncate text-xs font-medium text-slate-900">{user?.email}</p>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => handleNav('admin-overview')}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-emerald-800 hover:bg-slate-50"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        Dashboard admin
                      </button>
                    )}

                    <button
                      onClick={() => handleNav('my-bookings')}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Riwayat pemesanan
                    </button>

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                        handleNav('home');
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-rose-700 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => openAuthModal('login')} className="btn btn-primary btn-sm">
                Masuk / daftar
              </button>
            )}

            {isAdmin && currentView.startsWith('admin') && (
              <button onClick={() => handleNav('home')} className="btn btn-secondary btn-sm">
                Web publik
              </button>
            )}
          </div>

          {/* Mobile trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 md:hidden"
            aria-label="Buka menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <nav className="container flex flex-col py-2">
            {links.map((link) => (
              <button
                key={link.key}
                onClick={() => handleNav(link.key)}
                className={`py-2.5 text-left text-sm ${
                  currentView === link.key
                    ? 'font-medium text-emerald-800'
                    : 'text-slate-700'
                }`}
              >
                {link.label}
              </button>
            ))}

            <div className="mt-2 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <div className="space-y-1">
                  <p className="pb-1 text-xs text-slate-500">
                    Masuk sebagai <span className="font-medium text-slate-800">{user?.name}</span>
                  </p>
                  {isAdmin && (
                    <button
                      onClick={() => handleNav('admin-overview')}
                      className="flex w-full items-center gap-2 py-2 text-left text-sm font-medium text-emerald-800"
                    >
                      <Shield className="h-4 w-4" />
                      Dashboard admin
                    </button>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                      handleNav('home');
                    }}
                    className="flex w-full items-center gap-2 py-2 text-left text-sm text-rose-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="btn btn-primary w-full"
                >
                  Masuk / daftar
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
