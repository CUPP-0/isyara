import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  ShieldCheck,
  Trophy,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import {
  OtterMascot3D,
  type OtterMood,
} from "../components/mascot/OtterMascot3D";
import { SignAvatar3D } from "../components/lesson/SignAvatar3D";
import { apiFetch } from "../lib/api";
import { RoadUnitsSection } from "../components/layout/RoadUnitsSection";
import { OtterBear3D } from "../components/mascot/OtterBear3D";

const TESTIMONIALS = [
  {
    color: "#1E88E5",
    label: "Cerita Pembelajar",
    quote:
      "Sebelumnya saya kesulitan menghafal posisi tangan dari gambar statis. Dengan kontrol kecepatan 0.5x di ISYARA, saya bisa menyapa rekan Tuli di kantor dalam dua minggu.",
    name: "Nadia Kusuma",
    role: "Desainer Produk, Jakarta",
  },
  {
    color: "#16A34A",
    label: "Cerita Pengajar",
    quote:
      "Pemisahan tegas antara maskot pengingat dan demonstrator manusia tervalidasi membuat kosakata BISINDO tetap terjaga akurasinya bagi pemula.",
    name: "Dimas Prakoso",
    role: "Relawan Juru Bahasa Isyarat, Bandung",
  },
  {
    color: "#D97706",
    label: "Cerita Komunitas",
    quote:
      "ISYARA membuat belajar bahasa isyarat jadi seru dan konsisten. Streak harian dan misi mingguan bikin saya nggak mau berhenti belajar.",
    name: "Rina Saputri",
    role: "Mahasiswi, Surabaya",
  },
];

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
  const [otterMood, setOtterMood] = useState<OtterMood>("greet");
  const [previewVocabIdx, setPreviewVocabIdx] = useState(0);
  const [activeUnitIdx, setActiveUnitIdx] = useState(0);
  // ✅ PINDAHKAN 2 STATE INI KE DALAM COMPONENT
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("left");
  const [bearMood, setBearMood] = useState<"point" | "happy" | "celebrate">(
    "point",
  );

  const activeUnit = overview?.units?.[activeUnitIdx];
  const marqueeRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch<OverviewData>("/api/public/overview")
      .then(setOverview)
      .catch(() => null);
  }, []);

  const moodLabels: { mood: OtterMood; label: string }[] = [
    { mood: "greet", label: "Menyapa" },
    { mood: "idle", label: "Santai" },
    { mood: "happy", label: "Jawaban Benar" },
    { mood: "sad", label: "Perlu Coba Lagi" },
    { mood: "celebrate", label: "Lulus Pelajaran" },
  ];

  const activePreviewVocab = overview?.sampleVocabs?.[previewVocabIdx];

  const handleScrollDown = () => {
    marqueeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const marqueeItems = [
    {
      value: overview?.stats.totalUnits ?? 3,
      label: "Unit Kurikulum",
      color: "#1E88E5",
    },
    {
      value: overview?.stats.totalLessons ?? 10,
      label: "Lesson Interaktif",
      color: "#16A34A",
    },
    {
      value: `${overview?.stats.totalVocabularies ?? 15}+`,
      label: "Kosakata BISINDO",
      color: "#D97706",
    },
    {
      value: `${overview?.stats.totalLearners ?? 3}+`,
      label: "Pembelajar Aktif",
      color: "#0F2342",
    },
  ];

  const marqueeRepeated = [
    ...marqueeItems,
    ...marqueeItems,
    ...marqueeItems,
    ...marqueeItems,
  ];

  // Observer untuk slide-reveal (cara kerja)
  useEffect(() => {
    const slides = document.querySelectorAll(".slide-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      { threshold: 0.5 },
    );
    slides.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // ✅ HAPUS useEffect kedua yang observe .slide-horizontal — tidak perlu lagi

  return (
    <div className="min-h-screen bg-[#F8FBFF] text-[#0F2342]">
      <PublicHeader />

      {/* ============ HERO SECTION ============ */}
      <section className="relative overflow-hidden bg-white">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-radial-gradient(circle at 50% 35%, transparent 0px, transparent 22px, rgba(30,136,229,0.07) 23px, transparent 24px)",
          }}
        />
        <div className="relative z-10 flex flex-col items-center text-center px-4 pt-14 sm:pt-16 pb-4 sm:pb-52 min-h-[92vh]">
          <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.35em] text-[#1E88E5]">
            Learn Sign Language
          </p>
          <h1 className="font-display text-7xl sm:text-8xl lg:text-9xl font-extrabold text-[#1a3a8a] tracking-tight leading-[0.9] mt-3">
            ISYARA
          </h1>
          <p className="mt-4 text-base sm:text-lg font-medium text-[#475569] max-w-sm sm:max-w-md">
            Belajar Bahasa Isyarat, Satu Gerakan Setiap Hari.
          </p>
          <div className="relative mt-6">
            <div className="absolute inset-0 bg-[#facc15]/20 blur-3xl rounded-full scale-125 -z-10" />
            <OtterMascot3D mood={otterMood} height={300} />
          </div>
          <button
            onClick={handleScrollDown}
            className="group relative z-20 mt-8 inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#facc15] text-[#1a3a8a] font-display font-extrabold text-base shadow-[0_5px_0_#a16207] hover:bg-[#fde047] active:translate-y-1 active:shadow-none transition-all"
            aria-label="Gulir ke bawah"
          >
            <span>Jelajahi</span>
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </button>
        </div>
      </section>

      {/* ============ MARQUEE STATS STRIP ============ */}
      <div ref={marqueeRef} className="relative z-20">
        <div className="bg-white border-y border-[#e5e5e5] py-5 overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            {marqueeRepeated.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 mx-8 shrink-0">
                <span
                  className="font-mono text-2xl sm:text-3xl font-extrabold tabular-nums"
                  style={{ color: item.color }}
                >
                  {item.value} {item.label}
                </span>
                <svg
                  className="w-5 h-5 text-[#94a3b8] shrink-0"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============ ABOUT ============ */}
      <section ref={aboutRef} className="bg-white py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p className="text-sm font-bold text-[#1E88E5] tracking-tight uppercase">
                Tentang ISYARA
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.15] tracking-tight text-[#0F2342] text-balance">
                Platform Belajar Bahasa Isyarat Indonesia yang Interaktif &
                Menyenangkan
              </h2>
              <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
                ISYARA membantu kamu menguasai{" "}
                <strong className="text-[#0F2342]">
                  Bahasa Isyarat Indonesia (BISINDO)
                </strong>{" "}
                lewat latihan harian singkat, demonstrasi avatar 3D yang
                divalidasi penutur Tuli, dan tantangan berhadiah XP bersama Oli
                si berang-berang.
              </p>
              <p className="text-base text-[#475569] leading-relaxed">
                Dirancang untuk konsistensi, bukan hafalan sesat. Setiap sesi
                menggabungkan demonstrasi tangan yang akurat, kuis interaktif
                enam format, dan target harian yang ringan.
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
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border-2 border-[#e5e5e5] hover:border-[#1E88E5] text-[#0F2342] font-display font-bold text-base transition-colors whitespace-nowrap"
                >
                  Pelajari Cara Kerjanya
                </a>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 bg-[#22C55E]/10 blur-3xl rounded-full scale-125 -z-10" />
                <OtterMascot3D mood="celebrate" height={340} />
                <p className="mt-2 text-center text-sm font-bold text-[#1E88E5]">
                  Oli siap menemani kamu lulus pelajaran! 🎉
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CARA KERJA — 3 SLIDE ============ */}
      <section className="min-h-screen flex items-center justify-center bg-white px-6 sm:px-10 lg:px-20">
        <div className="max-w-5xl w-full slide-reveal">
          <p className="font-mono text-xs font-bold text-[#1E88E5] tracking-[0.3em] uppercase mb-6">
            01 · Demonstrasi Tervalidasi
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-7xl font-extrabold text-[#0F2342] leading-[1.05] text-balance">
            Avatar BISINDO 3D yang Akurat
          </h2>
          <p className="mt-8 text-lg sm:text-xl text-[#475569] leading-relaxed max-w-2xl">
            Atur kecepatan 0.5x hingga 1x dan putar sudut pandang 3D. Maskot Oli
            mendampingi sebagai pemandu, sementara gerakan isyarat diperagakan
            avatar manusia tervalidasi.
          </p>
        </div>
      </section>

      <section className="min-h-screen flex items-center justify-center bg-white px-6 sm:px-10 lg:px-20">
        <div className="max-w-5xl w-full slide-reveal">
          <p className="font-mono text-xs font-bold text-[#16A34A] tracking-[0.3em] uppercase mb-6">
            02 · Latihan 6 Format
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-7xl font-extrabold text-[#0F2342] leading-[1.05] text-balance">
            Kuis Aktif & Umpan Balik Cepat
          </h2>
          <p className="mt-8 text-lg sm:text-xl text-[#475569] leading-relaxed max-w-2xl">
            Tebak makna gerakan, cocokkan kosakata, pilih bentuk tangan, hingga
            menyusun kalimat isyarat dengan pemeriksaan aman di server.
          </p>
        </div>
      </section>

      <section className="min-h-screen flex items-center justify-center bg-white px-6 sm:px-10 lg:px-20">
        <div className="max-w-5xl w-full slide-reveal">
          <p className="font-mono text-xs font-bold text-[#D97706] tracking-[0.3em] uppercase mb-6">
            03 · Gamifikasi Nyata
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-7xl font-extrabold text-[#0F2342] leading-[1.05] text-balance">
            XP, Streak, Misi & Peringkat
          </h2>
          <p className="mt-8 text-lg sm:text-xl text-[#475569] leading-relaxed max-w-2xl">
            Pertahankan streak harian, selesaikan misi harian, kumpulkan lencana
            pencapaian, dan pantau posisimu di papan peringkat mingguan.
          </p>
        </div>
      </section>

      <RoadUnitsSection units={overview?.units ?? []} />

      {/* ============ 3D PREVIEW ============ */}
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-extrabold text-[#0F2342] text-balance">
              Coba Pengamatan Isyarat 3D Langsung
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Pilih kosakata di bawah ini untuk melihat avatar manusia
              memperagakan gerakan BISINDO yang telah divalidasi. Putar sudut
              pandang dengan mouse atau sentuhan jari.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {(overview?.sampleVocabs ?? []).slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPreviewVocabIdx(idx)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                    previewVocabIdx === idx
                      ? "bg-[#1E88E5] text-white"
                      : "bg-[#F1F6FE] text-[#0F2342] hover:bg-[#DBEAFE]"
                  }`}
                >
                  {v.word}
                </button>
              ))}
            </div>
            {activePreviewVocab && (
              <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#DCE8F8] text-sm">
                <p className="font-bold text-[#0F2342]">
                  {activePreviewVocab.word}
                </p>
                <p className="text-[#475569] mt-1">
                  {activePreviewVocab.meaning}
                </p>
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <SignAvatar3D
              gesturePreset={activePreviewVocab?.gesturePreset ?? "halo"}
              isValidated={activePreviewVocab?.isValidated ?? true}
              validatorName={
                activePreviewVocab?.validatorName ??
                "Tim Pengajar BISINDO ISYARA"
              }
              word={activePreviewVocab?.word ?? "Halo"}
              gestureGuide={activePreviewVocab?.gestureGuide}
              height={320}
            />
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="bg-white py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <div className="relative h-[420px] sm:h-[480px] w-full">
                <div className="absolute inset-0 bg-[#4aa8f0]/10 blur-3xl rounded-full scale-90 -z-10" />
                <OtterBear3D mood={bearMood} height={480} />
                <p className="absolute bottom-1 inset-x-0 text-center text-xs font-bold text-[#94a3b8] pointer-events-none">
                  ↻ seret untuk memutar
                </p>
              </div>
              {/* (opsional) tombol coba ekspresi */}
              <div className="mt-3 flex justify-center gap-2">
                {(["point", "happy", "celebrate"] as const).map((md) => (
                  <button
                    key={md}
                    onClick={() => setBearMood(md)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      bearMood === md
                        ? "bg-[#1E88E5] text-white"
                        : "bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]"
                    }`}
                  >
                    {md === "point"
                      ? "Tunjuk"
                      : md === "happy"
                        ? "Senang"
                        : "Rayakan"}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-h-[400px] flex flex-col justify-center">
              <div
                key={`${testimonialIdx}-${direction}`}
                className={`animate-slide-${direction}`}
              >
                <p
                  className="text-xs font-bold tracking-[0.3em] uppercase mb-4"
                  style={{ color: TESTIMONIALS[testimonialIdx].color }}
                >
                  {String(testimonialIdx + 1).padStart(2, "0")} ·{" "}
                  {TESTIMONIALS[testimonialIdx].label}
                </p>
                <blockquote className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F2342] leading-[1.15] text-balance">
                  "{TESTIMONIALS[testimonialIdx].quote}"
                </blockquote>
                <div className="mt-8 flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: `${TESTIMONIALS[testimonialIdx].color}15`,
                    }}
                  >
                    <span
                      className="text-lg font-bold"
                      style={{ color: TESTIMONIALS[testimonialIdx].color }}
                    >
                      {TESTIMONIALS[testimonialIdx].name[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-[#0F2342]">
                      {TESTIMONIALS[testimonialIdx].name}
                    </p>
                    <p className="text-sm text-[#64748b]">
                      {TESTIMONIALS[testimonialIdx].role}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 flex items-center gap-4">
                <button
                  onClick={() => {
                    setDirection("right");
                    setTestimonialIdx((i) =>
                      i === 0 ? TESTIMONIALS.length - 1 : i - 1,
                    );
                  }}
                  className="w-12 h-12 rounded-full border-2 border-[#e5e5e5] hover:border-[#1E88E5] flex items-center justify-center transition-colors"
                  aria-label="Testimoni sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5 text-[#0F2342]" />
                </button>

                <div className="flex gap-2">
                  {TESTIMONIALS.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setDirection(i > testimonialIdx ? "left" : "right");
                        setTestimonialIdx(i);
                      }}
                      className={`h-2 rounded-full transition-all ${
                        i === testimonialIdx
                          ? "w-8 bg-[#1E88E5]"
                          : "w-2 bg-[#e5e5e5] hover:bg-[#cbd5e1]"
                      }`}
                      aria-label={`Ke testimoni ${i + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => {
                    setDirection("left");
                    setTestimonialIdx((i) =>
                      i === TESTIMONIALS.length - 1 ? 0 : i + 1,
                    );
                  }}
                  className="w-12 h-12 rounded-full border-2 border-[#e5e5e5] hover:border-[#1E88E5] flex items-center justify-center transition-colors"
                  aria-label="Testimoni berikutnya"
                >
                  <ChevronRight className="w-5 h-5 text-[#0F2342]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Badge highlights */}
      <section className="bg-white pb-20 px-6 sm:px-10 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-[#334155]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Gratis untuk
              pemula
            </span>
            <span className="inline-flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#F59E0B]" /> Target belajar harian
              fleksibel
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1E88E5]" /> Kurikulum
              tervalidasi
            </span>
            <span className="inline-flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#CA8A04]" /> Lencana &
              leaderboard
            </span>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-white border-t border-[#E2ECF9] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#475569]">
          <div>
            <span className="font-display font-extrabold text-[#1E88E5]">
              ISYARA
            </span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>Learn Sign Language, One Gesture at a Time.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/dictionary" className="hover:text-[#1E88E5]">
              Kamus
            </Link>
            <Link to="/about" className="hover:text-[#1E88E5]">
              Tentang
            </Link>
            <Link to="/login" className="hover:text-[#1E88E5]">
              Masuk
            </Link>
            <Link to="/register" className="hover:text-[#1E88E5]">
              Daftar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
