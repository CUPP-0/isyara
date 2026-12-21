import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PublicHeader: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  const transparentAtTop = location.pathname === '/' && !scrolled && !open;

  const navLinks = [
    { to: '/', label: 'Beranda' },
    { to: '/#cara-kerja', label: 'Cara Kerja' },
    { to: '/dictionary', label: 'Kamus' },
    { to: '/about', label: 'Tentang' },
  ];

  const primaryHref = user ? (user.role === 'admin' ? '/admin' : '/learn') : '/register';
  const primaryLabel = user ? (user.role === 'admin' ? 'Panel Admin' : 'Lanjut Belajar') : 'Mulai Belajar';

  return (
    <header className={`${location.pathname === "/" ? "fixed" : "sticky"} inset-x-0 top-0 z-40 transition-all duration-300 ${transparentAtTop ? "bg-transparent border-b border-transparent" : "bg-white/90 backdrop-blur-xl border-b border-[#E2ECF9] shadow-sm"}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className={`font-display text-2xl font-extrabold tracking-tight whitespace-nowrap shrink-0 ${transparentAtTop ? "text-white drop-shadow-sm" : "text-[#1E88E5]"}`}
        >
          ISYARA
        </Link>

        <nav className={`hidden md:flex items-center gap-6 text-sm font-semibold ${transparentAtTop ? "text-white drop-shadow-sm" : "text-[#334155]"}`}>
          {navLinks.map((item) => {
            const isActive = location.pathname === item.to;
            return item.to.startsWith('/#') ? (
              <a
                key={item.to}
                href={item.to}
                className="hover:text-[#1E88E5] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                className={`hover:text-[#1E88E5] transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#1E88E5]' : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {!user && (
            <Link
              to="/login"
              className="hover:text-[#1E88E5] transition-colors whitespace-nowrap shrink-0"
            >
              Masuk
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={primaryHref}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1E88E5] hover:bg-[#1565C0] text-white text-sm font-bold shadow-[0_3px_0_#1565C0] active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap shrink-0"
          >
            {primaryLabel}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className={`md:hidden p-2 rounded-xl border ${transparentAtTop ? "border-white/40 text-white" : "border-[#DCE8F8] text-[#0F2342]"}`}
            aria-label="Buka menu navigasi"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-[#E2ECF9] px-4 py-4 space-y-2">
          {navLinks.map((item) =>
            item.to.startsWith('/#') ? (
              <a
                key={item.to}
                href={item.to}
                onClick={() => setOpen(false)}
                className="block py-2 text-sm font-semibold text-[#0F2342]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="block py-2 text-sm font-semibold text-[#0F2342]"
              >
                {item.label}
              </Link>
            ),
          )}
          {!user && (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-semibold text-[#0F2342]"
            >
              Masuk
            </Link>
          )}
          <Link
            to={primaryHref}
            onClick={() => setOpen(false)}
            className="block w-full text-center py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            {primaryLabel}
          </Link>
        </div>
      )}
    </header>
  );
};
