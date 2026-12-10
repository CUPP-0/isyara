import React from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/layout/PublicHeader';
import { OtterMascot3D } from '../components/mascot/OtterMascot3D';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <PublicHeader />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2342] text-balance">
              Tentang ISYARA & Bahasa Isyarat Indonesia (BISINDO)
            </h1>
            <p className="text-base text-[#334155] leading-relaxed">
              ISYARA lahir untuk menjembatani komunikasi antara teman Tuli dan masyarakat dengar di Indonesia melalui pendekatan gamifikasi yang ramah, konsisten, dan menghormati keaslian bahasa isyarat.
            </p>
            <p className="text-base text-[#334155] leading-relaxed">
              BISINDO adalah bahasa isyarat alami yang berkembang dan digunakan oleh komunitas Tuli di Indonesia, memiliki struktur tata bahasa visual dan ekspresi non-manual (mimik wajah, gerak kepala, dan arah pandang) yang unik.
            </p>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/src/assets/images/bisindo_community_hero_1796802563669.jpg"
              alt="Komunitas belajar BISINDO"
              referrerPolicy="no-referrer"
              className="w-full rounded-3xl border border-[#DCE8F8] object-cover aspect-[4/3]"
            />
          </div>
        </div>

        <div className="bg-white border border-[#DCE8F8] rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 bg-[#EBF4FF] rounded-2xl p-4">
            <OtterMascot3D mood="idle" height={240} />
          </div>
          <div className="md:col-span-7 space-y-3">
            <h2 className="font-display text-2xl font-extrabold text-[#0F2342]">
              Mengapa Maskot Oli Berbeda dari Demonstrator Isyarat?
            </h2>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              Oli si berang-berang bertugas sebagai teman belajar yang menyapa, menyemangati, dan merayakan progresmu. Namun untuk menjaga akurasi gerakan tangan, bentuk jari, serta ekspresi wajah BISINDO, seluruh demonstrasi kosakata hanya diperagakan oleh avatar manusia 3D atau rekaman penutur BISINDO yang telah divalidasi.
            </p>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              Jika suatu kosakata belum memiliki aset animasi tervalidasi, ISYARA menampilkannya sebagai placeholder transparan agar kamu tidak mempelajari gerakan yang keliru.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-[#1E88E5] text-white font-bold text-sm"
              >
                Mulai Belajar Gratis
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
