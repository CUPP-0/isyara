import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicHeader } from '../components/layout/PublicHeader';
import { OtterMascot3D } from '../components/mascot/OtterMascot3D';
import { useAuth } from '../context/AuthContext';

export const RegisterPage: React.FC = () => {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(username, email, password);
      navigate('/learn');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registrasi gagal.');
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

  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <PublicHeader />
      <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 hidden lg:block bg-[#DCFCE7] border border-[#BBF7D0] rounded-3xl p-6 text-center">
          <OtterMascot3D mood="happy" height={280} />
          <p className="font-display font-bold text-lg text-[#0F2342] mt-2">
            Mulai Perjalanan BISINDO-mu!
          </p>
          <p className="text-sm text-[#334155] mt-1">
            Gratis untuk semua pembelajar. Raih XP, jaga streak, dan buka seluruh unit pelajaran.
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE8F8] rounded-3xl p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342]">
            Buat Akun ISYARA
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Simpan progres belajarmu di database secara aman.
          </p>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm font-medium text-[#B91C1C]">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogle}
            className="mt-6 w-full py-3 px-4 rounded-xl border-2 border-[#DCE8F8] hover:border-[#1E88E5] bg-white font-bold text-sm text-[#0F2342] transition-colors disabled:opacity-60"
          >
            Daftar Cepat dengan Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-[#64748B]">
            <div className="flex-1 h-px bg-[#E2ECF9]" />
            <span>atau daftar dengan email</span>
            <div className="flex-1 h-px bg-[#E2ECF9]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                Nama Tampilan
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: Nadia Kusuma"
                className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
              />
            </div>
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#1E88E5] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-extrabold text-sm shadow-[0_3px_0_#15803D] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60"
            >
              {submitting ? 'Mendaftarkan...' : 'Buat Akun Sekarang'}
            </button>
          </form>

          <p className="mt-6 pt-4 border-t border-[#E2ECF9] text-sm text-[#475569]">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-bold text-[#1E88E5] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
