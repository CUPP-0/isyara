import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Flame, ShieldCheck, Trophy } from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { OtterMascot3D, type OtterMood } from '../components/mascot/OtterMascot3D';
import { SignAvatar3D } from '../components/lesson/SignAvatar3D';
import { apiFetch } from '../lib/api';

interface OverviewData {
  stats: {
    totalUnits: number;
    totalLessons: number;
    totalVocabularies: number;
    totalLearners: number;
  };
  units: {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    coverImage: string | null;
    accentColor: string;
  }[];
  sampleVocabs: {
    id: number;
    word: string;
    meaning: string;
    gestureGuide: string;
    gesturePreset: string | null;
    isValidated: boolean | null;
    validatorName: string | null;
  }[];
}

export const LandingPage: React.FC = () => {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [otterMood, setOtterMood] = useState<OtterMood>('greet');
  const [previewVocabIdx, setPreviewVocabIdx] = useState(0);

  useEffect(() => {
    apiFetch<OverviewData>('/api/public/overview')
      .then(setOverview)
      .catch(() => null);
  }, []);

  const moodLabels: { mood: OtterMood; label: string }[] = [
    { mood: 'greet', label: 'Menyapa' },
    { mood: 'idle', label: 'Santai' },
    { mood: 'happy', label: 'Jawaban Benar' },
    { mood: 'sad', label: 'Perlu Coba Lagi' },
    { mood: 'celebrate', label: 'Lulus Pelajaran' },
  ];

  const activePreviewVocab = overview?.sampleVocabs?.[previewVocabIdx];

  return (
    <div className="min-h-screen bg-[#F8FBFF] text-[#0F2342]">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B2345] via-[#123D70] to-[#1767A8] pt-28 pb-14 lg:pt-32 lg:pb-16">\n        <div aria-hidden="true" className="pointer-events-none absolute -top-36 -right-24 h-[34rem] w-[34rem] rounded-full bg-[#60A5FA]/20 blur-3xl" />\n        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-24 h-[30rem] w-[30rem] rounded-full bg-[#22C55E]/10 blur-3xl" />\n        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-[#CDE7FF] backdrop-blur-sm"><span className="h-2 w-2 rounded-full bg-[#4ADE80]" /> BELAJAR BISINDO DENGAN CARA BARU</div>\n            <p className="text-sm font-bold text-[#8CCBFF] tracking-tight">
              Learn Sign Language, One Gesture at a Time.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.12] tracking-tight text-[#0F2342] text-balance">
              Belajar Bahasa Isyarat Jadi Lebih Menyenangkan!
            </h1>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-xl">
              Kuasai Bahasa Isyarat Indonesia (BISINDO) lewat latihan harian singkat, demonstrasi avatar 3D yang divalidasi penutur Tuli, dan tantangan berhadiah XP bersama Oli si berang-berang.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-extrabold text-base shadow-[0_4px_0_#15803D] active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap"
              >
                <span>Mulai Belajar Sekarang</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#cara-kerja"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 border border-white/30 hover:bg-white/20 text-white backdrop-blur-sm font-display font-bold text-base transition-colors whitespace-nowrap"
              >
                Pelajari Cara Kerjanya
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#EBF4FF] border border-[#CFE2FA] p-5 sm:p-6">
              <OtterMascot3D mood={otterMood} height={320} />
              <div className="mt-3 pt-3 border-t border-[#CFE2FA] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E88E5]">
                  Oli, teman belajarmu di ISYARA
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {moodLabels.map((m) => (
                    <button
                      key={m.mood}
                      type="button"
                      onClick={() => setOtterMood(m.mood)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                        otterMood === m.mood
                          ? 'bg-[#1E88E5] text-white'
                          : 'bg-white text-[#334155] hover:bg-[#DBEAFE]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Real Statistics Row */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {overview?.stats.totalUnits ?? 3} Unit
            </p>
            <p className="text-xs sm:text-sm text-blue-100/80 mt-1">Kurikulum Terstruktur</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-[#86EFAC] tabular-nums">
              {overview?.stats.totalLessons ?? 10} Lesson
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">Latihan Interaktif</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-[#FCD34D] tabular-nums">
              {overview?.stats.totalVocabularies ?? 15}+ Kosakata
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">Kamus BISINDO Visual</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {overview?.stats.totalLearners ?? 3}+ Pembelajar
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">Aktif Berlatih di Platform</p>
          </div>
        </div>
      </section>

      </div>
      </section>

      {/* Feature marquee */}
      <section aria-label="Fitur ISYARA" className="overflow-hidden border-b border-[#DCE8F8] bg-white py-5">
        <div className="flex w-max animate-[isyaraMarquee_32s_linear_infinite] items-center gap-10 whitespace-nowrap px-6 text-sm font-semibold tracking-wide text-[#334155]">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex items-center gap-10">
              {["BISINDO untuk semua", "Avatar 3D interaktif", "Latihan singkat setiap hari", "Belajar sambil bermain", "Bangun komunikasi inklusif"].map((item) => (
                <span key={item} className="inline-flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#1E88E5]" />{item}</span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Keunggulan & Cara Kerja */}
      <section id="cara-kerja" className="bg-white border-y border-[#E2ECF9] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl font-extrabold text-[#0F2342] text-balance">
              Dirancang untuk Konsistensi, Bukan Hafalan Sesat
            </h2>
            <p className="mt-3 text-base text-[#475569] leading-relaxed">
              Setiap sesi menggabungkan demonstrasi tangan yang akurat, kuis interaktif enam format, dan target harian yang ringan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#F8FBFF] border border-[#DCE8F8]">
              <p className="font-mono text-xs font-bold text-[#1E88E5] mb-2">01 · Demonstrasi Tervalidasi</p>
              <h3 className="font-display text-xl font-bold text-[#0F2342]">
                Avatar BISINDO 3D Akurat
              </h3>
              <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                Atur kecepatan 0.5x hingga 1x dan putar sudut pandang 3D. Maskot Oli mendampingi sebagai pemandu, sementara gerakan isyarat diperagakan avatar manusia tervalidasi.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8FBFF] border border-[#DCE8F8]">
              <p className="font-mono text-xs font-bold text-[#16A34A] mb-2">02 · Latihan 6 Format</p>
              <h3 className="font-display text-xl font-bold text-[#0F2342]">
                Kuis Aktif & Umpan Balik Cepat
              </h3>
              <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                Tebak makna gerakan, cocokkan kosakata, pilih bentuk tangan, hingga menyusun kalimat isyarat dengan pemeriksaan aman di server.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8FBFF] border border-[#DCE8F8]">
              <p className="font-mono text-xs font-bold text-[#D97706] mb-2">03 · Gamifikasi Nyata</p>
              <h3 className="font-display text-xl font-bold text-[#0F2342]">
                XP, Streak, Misi & Peringkat
              </h3>
              <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                Pertahankan streak harian, selesaikan misi harian, kumpulkan lencana pencapaian, dan pantau posisimu di papan peringkat mingguan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Preview Materi (3 Units) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-[#0F2342]">
              Jalur Pembelajaran Bertahap
            </h2>
            <p className="mt-2 text-base text-[#475569]">
              Buka pelajaran satu per satu dari salam dasar hingga percakapan sehari-hari.
            </p>
          </div>
          <Link
            to="/dictionary"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#1E88E5] hover:underline"
          >
            <BookOpen className="w-4 h-4" />
            <span>Jelajahi Kamus BISINDO</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(overview?.units ?? []).map((unit) => (
            <div
              key={unit.id}
              className="rounded-2xl bg-white border border-[#DCE8F8] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F1F6FE] overflow-hidden">
                {unit.coverImage ? (
                  <img
                    src={unit.coverImage}
                    alt={unit.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#1E88E5] font-bold">
                    {unit.title}
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#0F2342]">
                    {unit.title}
                  </h3>
                  <p className="text-xs font-bold text-[#1E88E5] mt-1">{unit.subtitle}</p>
                  <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                    {unit.description}
                  </p>
                </div>
                <Link
                  to="/register"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#1E88E5] hover:text-[#1565C0]"
                >
                  <span>Mulai Unit Ini</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 3D BISINDO Preview */}
      <section className="bg-white border-y border-[#E2ECF9] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-extrabold text-[#0F2342] text-balance">
              Coba Pengamatan Isyarat 3D Langsung
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Pilih kosakata di bawah ini untuk melihat avatar manusia memperagakan gerakan BISINDO yang telah divalidasi. Putar sudut pandang dengan mouse atau sentuhan jari.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {(overview?.sampleVocabs ?? []).slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPreviewVocabIdx(idx)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                    previewVocabIdx === idx
                      ? 'bg-[#1E88E5] text-white'
                      : 'bg-[#F1F6FE] text-[#0F2342] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {v.word}
                </button>
              ))}
            </div>
            {activePreviewVocab && (
              <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#DCE8F8] text-sm">
                <p className="font-bold text-[#0F2342]">{activePreviewVocab.word}</p>
                <p className="text-[#475569] mt-1">{activePreviewVocab.meaning}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <SignAvatar3D
              gesturePreset={activePreviewVocab?.gesturePreset ?? 'halo'}
              isValidated={activePreviewVocab?.isValidated ?? true}
              validatorName={activePreviewVocab?.validatorName ?? 'Tim Pengajar BISINDO ISYARA'}
              word={activePreviewVocab?.word ?? 'Halo'}
              gestureGuide={activePreviewVocab?.gestureGuide}
              height={320}
            />
          </div>
        </div>
      </section>

      {/* Community & Testimonials */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <img
              src="/src/assets/images/bisindo_community_hero_1796802563669.jpg"
              alt="Komunitas pembelajar BISINDO berlatih bersama"
              referrerPolicy="no-referrer"
              className="w-full rounded-3xl border border-[#DCE8F8] object-cover aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-3xl font-extrabold text-[#0F2342]">
              Cerita Pembelajar & Pengajar BISINDO
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-white border border-[#DCE8F8]">
                <p className="text-sm text-[#334155] leading-relaxed">
                  "Sebelumnya saya kesulitan menghafal posisi tangan dari gambar statis. Dengan kontrol kecepatan 0.5x di ISYARA, saya bisa menyapa rekan Tuli di kantor dalam dua minggu."
                </p>
                <div className="mt-4 text-xs text-[#475569]">
                  <span className="font-bold text-[#0F2342]">Nadia Kusuma</span>
                  <span aria-hidden="true"> · </span>
                  <span>Desainer Produk, Jakarta</span>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#DCE8F8]">
                <p className="text-sm text-[#334155] leading-relaxed">
                  "Pemisahan tegas antara maskot pengingat dan demonstrator manusia tervalidasi membuat kosakata BISINDO tetap terjaga akurasinya bagi pemula."
                </p>
                <div className="mt-4 text-xs text-[#475569]">
                  <span className="font-bold text-[#0F2342]">Dimas Prakoso</span>
                  <span aria-hidden="true"> · </span>
                  <span>Relawan Juru Bahasa Isyarat, Bandung</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm font-semibold text-[#334155]">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Gratis untuk pemula
              </span>
              <span className="inline-flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#F59E0B]" /> Target belajar harian fleksibel
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1E88E5]" /> Kurikulum tervalidasi
              </span>
              <span className="inline-flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#CA8A04]" /> Lencana & leaderboard
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-[#E2ECF9] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#475569]">
          <div>
            <span className="font-display font-extrabold text-[#1E88E5]">ISYARA</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Learn Sign Language, One Gesture at a Time.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/dictionary" className="hover:text-[#1E88E5]">Kamus</Link>
            <Link to="/about" className="hover:text-[#1E88E5]">Tentang</Link>
            <Link to="/login" className="hover:text-[#1E88E5]">Masuk</Link>
            <Link to="/register" className="hover:text-[#1E88E5]">Daftar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
