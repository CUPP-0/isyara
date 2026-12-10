import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Compass,
  FolderTree,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminShell: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const items = [
    { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard },
    { to: '/admin/categories', label: 'Kategori', icon: FolderTree },
    { to: '/admin/units', label: 'Unit', icon: Layers },
    { to: '/admin/lessons', label: 'Pelajaran', icon: Compass },
    { to: '/admin/vocabularies', label: 'Kosakata & 3D', icon: BookOpen },
    { to: '/admin/questions', label: 'Bank Soal', icon: HelpCircle },
    { to: '/admin/shop', label: 'Toko XP', icon: ShoppingBag },
    { to: '/admin/users', label: 'Pengguna', icon: Users },
    { to: '/admin/achievements', label: 'Pencapaian', icon: Award },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#E2E8F0] px-4 py-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between px-2 mb-6">
            <Link to="/admin" className="font-display text-xl font-extrabold text-[#1E88E5]">
              ISYARA Admin
            </Link>
            <Link
              to="/learn"
              className="text-xs font-semibold text-[#1E88E5] hover:underline whitespace-nowrap"
            >
              Mode Belajar
            </Link>
          </div>
          <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1">
            {items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#EBF4FF] text-[#1E88E5]'
                      : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {user && (
          <div className="hidden lg:block pt-4 mt-6 border-t border-[#E2E8F0]">
            <p className="px-2 text-xs font-bold text-[#0F172A] truncate">{user.username}</p>
            <p className="px-2 text-xs text-[#64748B] truncate mb-2">{user.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </aside>

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-[#E2E8F0] px-6 h-14 flex items-center justify-between">
          <h1 className="font-display text-lg font-bold text-[#0F172A] truncate">{title}</h1>
          <span className="text-xs font-medium text-[#64748B] whitespace-nowrap">
            Pengelolaan Kurikulum BISINDO
          </span>
        </header>
        <main className="p-6 max-w-6xl mx-auto">{children}</main>
      </div>
    </div>
  );
};
