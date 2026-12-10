import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicHeader } from '../components/layout/PublicHeader';
import { OtterMascot3D } from '../components/mascot/OtterMascot3D';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, claimAdmin, hasAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showAdminClaim, setShowAdminClaim] = useState(false);
  const [adminName, setAdminName] = useState('Admin ISYARA');
  const [adminPasscode, setAdminPasscode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/learn');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      const user = await loginWithGoogle();
      navigate(user.role === 'admin' ? '/admin' : '/learn');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google Sign-In gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await claimAdmin(email, adminName, password, adminPasscode);
      navigate('/admin');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyiapkan akun admin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <PublicHeader />
      <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 hidden lg:block bg-[#EBF4FF] border border-[#CFE2FA] rounded-3xl p-6 text-center">
          <OtterMascot3D mood="greet" height={280} />
          <p className="font-display font-bold text-lg text-[#0F2342] mt-2">
            Selamat datang kembali!
          </p>
          <p className="text-sm text-[#475569] mt-1">
            Oli sudah menyiapkan latihan BISINDO hari ini untuk menjaga streak-mu.
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE8F8] rounded-3xl p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342]">
            {showAdminClaim ? 'Penyiapan Admin Awal' : 'Masuk ke ISYARA'}
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            {showAdminClaim
              ? 'Daftarkan akun administrator pertama untuk mengelola kurikulum BISINDO.'
              : 'Lanjutkan progres belajarmu atau masuk menggunakan akun Google.'}
          </p>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm font-medium text-[#B91C1C]">
              {error}
            </div>
          )}

          {!showAdminClaim ? (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogle}
                className="mt-6 w-full py-3 px-4 rounded-xl border-2 border-[#DCE8F8] hover:border-[#1E88E5] bg-white font-bold text-sm text-[#0F2342] transition-colors disabled:opacity-60"
              >
                Masuk dengan Google
              </button>

              <div className="my-5 flex items-center gap-3 text-xs text-[#64748B]">
                <div className="flex-1 h-px bg-[#E2ECF9]" />
                <span>atau masuk dengan email</span>
                <div className="flex-1 h-px bg-[#E2ECF9]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1.5">
                    Kata Sandi
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-[#1E88E5] hover:bg-[#1565C0] text-white font-display font-extrabold text-sm shadow-[0_3px_0_#1565C0] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60"
                >
                  {submitting ? 'Memproses...' : 'Masuk'}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleAdminClaim} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1.5">
                  Nama Admin
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1.5">
                  Email Admin
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1.5">
                  Kata Sandi Admin (min. 8 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1.5">
                  Kode Akses (jika diatur pada environment)
                </label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Opsional saat klaim pertama"
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-[#0F2342] text-white font-display font-extrabold text-sm"
              >
                {submitting ? 'Menyimpan...' : 'Klaim & Masuk sebagai Admin'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-[#E2ECF9] flex flex-wrap items-center justify-between gap-2 text-sm text-[#475569]">
            <span>
              Belum punya akun?{' '}
              <Link to="/register" className="font-bold text-[#1E88E5] hover:underline">
                Daftar gratis
              </Link>
            </span>
            {!hasAdmin && (
              <button
                type="button"
                onClick={() => setShowAdminClaim((v) => !v)}
                className="text-xs font-bold text-[#0F2342] hover:underline"
              >
                {showAdminClaim ? 'Kembali ke Login Biasa' : 'Siapkan Admin Pertama'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
