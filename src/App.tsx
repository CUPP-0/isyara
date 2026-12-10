import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AboutPage } from './pages/AboutPage';
import { LearnPage } from './pages/LearnPage';
import { UnitDetailPage } from './pages/UnitDetailPage';
import { LessonPage } from './pages/LessonPage';
import { DictionaryPage } from './pages/DictionaryPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ShopPage } from './pages/ShopPage';
import { InventoryPage } from './pages/InventoryPage';
import { ProfileCustomizePage } from './pages/ProfileCustomizePage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminUnitsPage } from './pages/admin/AdminUnitsPage';
import { AdminLessonsPage } from './pages/admin/AdminLessonsPage';
import { AdminVocabulariesPage } from './pages/admin/AdminVocabulariesPage';
import { AdminQuestionsPage } from './pages/admin/AdminQuestionsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAchievementsPage } from './pages/admin/AdminAchievementsPage';
import { AdminShopPage } from './pages/admin/AdminShopPage';

function RequireUser({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FBFF] flex items-center justify-center text-sm font-bold text-[#1E88E5]">
        Memuat ISYARA...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm font-bold text-[#1E88E5]">
        Memverifikasi akses admin...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/learn" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/dictionary" element={<DictionaryPage />} />

          {/* User Protected */}
          <Route
            path="/learn"
            element={
              <RequireUser>
                <LearnPage />
              </RequireUser>
            }
          />
          <Route
            path="/learn/unit/:id"
            element={
              <RequireUser>
                <UnitDetailPage />
              </RequireUser>
            }
          />
          <Route
            path="/lesson/:id"
            element={
              <RequireUser>
                <LessonPage />
              </RequireUser>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <RequireUser>
                <LeaderboardPage />
              </RequireUser>
            }
          />
          <Route
            path="/achievements"
            element={
              <RequireUser>
                <AchievementsPage />
              </RequireUser>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireUser>
                <ProfilePage />
              </RequireUser>
            }
          />
          <Route
            path="/profile/customize"
            element={
              <RequireUser>
                <ProfileCustomizePage />
              </RequireUser>
            }
          />
          <Route
            path="/shop"
            element={
              <RequireUser>
                <ShopPage />
              </RequireUser>
            }
          />
          <Route
            path="/inventory"
            element={
              <RequireUser>
                <InventoryPage />
              </RequireUser>
            }
          />
          <Route path="/u/:id" element={<PublicProfilePage />} />
          <Route path="/profile/:id" element={<PublicProfilePage />} />

          {/* Admin Protected */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminOverviewPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <RequireAdmin>
                <AdminCategoriesPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/units"
            element={
              <RequireAdmin>
                <AdminUnitsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/lessons"
            element={
              <RequireAdmin>
                <AdminLessonsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/vocabularies"
            element={
              <RequireAdmin>
                <AdminVocabulariesPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/questions"
            element={
              <RequireAdmin>
                <AdminQuestionsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAdmin>
                <AdminUsersPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/achievements"
            element={
              <RequireAdmin>
                <AdminAchievementsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/shop"
            element={
              <RequireAdmin>
                <AdminShopPage />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
