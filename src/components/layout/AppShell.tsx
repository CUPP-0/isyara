import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Backpack,
  BookOpen,
  Compass,
  Flame,
  Heart,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  User,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, stats, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/learn', label: 'Belajar', icon: Compass },
    { to: '/dictionary', label: 'Kamus', icon: BookOpen },
    { to: '/shop', label: 'Toko XP', icon: ShoppingBag },
    { to: '/inventory', label: 'Koleksi', icon: Backpack },
    { to: '/leaderboard', label: 'Peringkat', icon: Trophy },
    { to: '/achievements', label: 'Pencapaian', icon: Award },
    { to: '/profile', label: 'Profil', icon: User },
  ];

  const mobileNavItems = [
    { to: '/learn', label: 'Belajar', icon: Compass },
    { to: '/dictionary', label: 'Kamus', icon: BookOpen },
    { to: '/shop', label: 'Toko XP', icon: ShoppingBag },
    { to: '/leaderboard', label: 'Peringkat', icon: Trophy },
    { to: '/profile', label: 'Profil', icon: User },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F8FBFF] text-[#0F2342] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E2ECF9] px-4 py-6 justify-between">
        <div>
          <Link
            to="/learn"
            className="px-3 font-display text-2xl font-extrabold tracking-tight text-[#1E88E5] block mb-8 whitespace-nowrap"
          >
            ISYARA
          </Link>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                location.pathname === item.to ||
                (item.to === '/learn' && location.pathname.startsWith('/learn/')) ||
                (item.to === '/profile' && location.pathname.startsWith('/profile/'));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#EBF4FF] text-[#1E88E5] border border-[#BFDBFE]'
                      : 'text-[#475569] hover:bg-[#F8FBFF] hover:text-[#0F2342]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold text-[#0F2342] bg-[#FEF9C3] border border-[#FDE047] hover:bg-[#FEF08A] transition-colors mt-4 whitespace-nowrap"
              >
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#CA8A04]" />
                <span>Panel Admin</span>
              </Link>
            )}
          </nav>
        </div>

        {user && (
          <div className="pt-4 border-t border-[#E2ECF9]">
            <div className="px-3 mb-3">
              <p className="text-sm font-bold text-[#0F2342] truncate">{user.username}</p>
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-8">
        {/* Top Gamification Bar (Mobile & Desktop) */}
        <header className="sticky top-0 z-30 bg-white/95 border-b border-[#E2ECF9] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            to="/learn"
            className="lg:hidden font-display text-xl font-extrabold text-[#1E88E5] whitespace-nowrap"
          >
            ISYARA
          </Link>
          <div className="hidden lg:block text-sm font-semibold text-[#475569]">
            Belajar Bahasa Isyarat Indonesia (BISINDO)
          </div>

          {stats && (
            <div className="flex items-center gap-4 sm:gap-6 text-sm font-bold tabular-nums">
              <div className="flex items-center gap-1.5 text-[#D97706]" title="Streak Harian">
                <Flame className="w-4 h-4 fill-[#F59E0B] text-[#D97706]" />
                <span>{stats.currentStreak}</span>
              </div>
              <Link
                to="/shop"
                className="flex items-center gap-1.5 text-[#1E88E5] hover:underline"
                title={`Saldo Belanja: ${stats.availableXp} XP · Total Diperoleh: ${stats.totalXp} XP`}
              >
                <Zap className="w-4 h-4 fill-[#38BDF8] text-[#1E88E5]" />
                <span>{stats.availableXp} XP</span>
              </Link>
              <div className="flex items-center gap-1.5 text-[#DC2626]" title="Hati Belajar">
                <Heart className="w-4 h-4 fill-[#EF4444] text-[#DC2626]" />
                <span>
                  {stats.hearts}/{stats.maxHearts}
                </span>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">{children}</main>
      </div>

      {/* Mobile Bottom Navigation (within 15% viewport height cap) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E2ECF9] h-16 px-2 flex items-center justify-around">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to === '/learn' && location.pathname.startsWith('/learn/')) ||
            (item.to === '/profile' && location.pathname.startsWith('/profile/'));
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2 py-1 rounded-xl text-[11px] font-bold transition-colors ${
                active ? 'text-[#1E88E5] bg-[#EBF4FF]' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate max-w-[60px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
