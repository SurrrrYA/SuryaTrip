import React, { useEffect, useState } from 'react';
import { X, Lock, Mail, User, Phone, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError(null);
    setLoading(false);
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        if (password !== passwordConfirmation) {
          throw new Error('Konfirmasi kata sandi tidak cocok.');
        }
        await register({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
          phone,
        });
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat otentikasi.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setError(null);
    setLoading(true);
    try {
      await login(demoEmail, demoPassword);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal login dengan akun demo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="card relative w-full max-w-md overflow-hidden animate-fade-up">
        <div className="flex items-start justify-between border-b border-slate-200 p-5">
          <div>
            <p className="eyebrow">Akun SuryaTrip</p>
            <h2 className="mt-1.5 text-lg font-semibold text-slate-900">
              {mode === 'login' ? 'Masuk ke akun' : 'Buat akun baru'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'login'
                ? 'Akses riwayat pemesanan dan status pembayaran.'
                : 'Daftar gratis untuk menyimpan dan membayar reservasi.'}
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

        <div className="p-5">
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-md border border-slate-200 bg-slate-50 p-1">
            {[
              { key: 'login', label: 'Masuk' },
              { key: 'register', label: 'Daftar' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setMode(tab.key);
                  setError(null);
                }}
                className={`rounded px-3 py-1.5 text-xs transition-colors ${
                  mode === tab.key
                    ? 'bg-white font-medium text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <>
                <div>
                  <label className="label" htmlFor="auth-name">Nama lengkap</label>
                  <div className="relative">
                    <User className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      placeholder="Budi Santoso"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input pl-9"
                    />
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="auth-phone">Nomor WhatsApp</label>
                  <div className="relative">
                    <Phone className="input-icon" />
                    <input
                      id="auth-phone"
                      type="text"
                      placeholder="08123456789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input pl-9"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="label" htmlFor="auth-email">Email</label>
              <div className="relative">
                <Mail className="input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="auth-password">Kata sandi</label>
              <div className="relative">
                <Lock className="input-icon" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-9"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="label" htmlFor="auth-password-confirmation">
                  Konfirmasi kata sandi
                </label>
                <div className="relative">
                  <Lock className="input-icon" />
                  <input
                    id="auth-password-confirmation"
                    type="password"
                    required
                    placeholder="Ketik ulang kata sandi"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    className="input pl-9"
                  />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  {mode === 'login' ? 'Masuk' : 'Daftar akun'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          {import.meta.env.DEV && (
            <div className="mt-5 border-t border-slate-200 pt-4">
              <p className="mb-2 text-center text-[11px] text-slate-500">Akun demo (mode lokal)</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@suryatrip.com', 'password123')}
                  disabled={loading}
                  className="rounded-md border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-slate-300"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    Admin
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                    admin@suryatrip.com
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('budi@gmail.com', 'password123')}
                  disabled={loading}
                  className="rounded-md border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-slate-300"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    Customer
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                    budi@gmail.com
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
