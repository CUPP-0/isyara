import React, { useCallback, useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, Clock, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PublicHeader } from '../components/layout/PublicHeader';
import { SignAvatar3D } from '../components/lesson/SignAvatar3D';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface VocabItem {
  id: number;
  word: string;
  meaning: string;
  pronunciationHint: string;
  gestureGuide: string;
  handshapeNotes: string;
  exampleSentence: string;
  difficulty: string;
  categoryName: string | null;
  categorySlug: string | null;
  gesturePreset: string | null;
  assetUrl: string | null;
  videoUrl: string | null;
  isValidated: boolean | null;
  validatorName: string | null;
  isFavorite: boolean;
}

interface CategoryItem {
  id: number;
  slug: string;
  name: string;
}

export const DictionaryPage: React.FC = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [items, setItems] = useState<VocabItem[]>([]);
  const [selected, setSelected] = useState<VocabItem | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDictionary = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (category !== 'all') params.set('category', category);
      if (onlyFavorites) params.set('favorites', 'true');
      const res = await apiFetch<{ categories: CategoryItem[]; items: VocabItem[] }>(
        `/api/dictionary?${params.toString()}`,
      );
      setCategories(res.categories);
      setItems(res.items);
      setSelected((prev) => {
        if (prev && res.items.some((i) => i.id === prev.id)) {
          return res.items.find((i) => i.id === prev.id) || res.items[0] || null;
        }
        return res.items[0] || null;
      });
    } finally {
      setLoading(false);
    }
  }, [search, category, onlyFavorites]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDictionary();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadDictionary]);

  const handleToggleFavorite = async (vocabId: number) => {
    if (!user) return;
    const res = await apiFetch<{ isFavorite: boolean }>(
      `/api/dictionary/${vocabId}/favorite`,
      { method: 'POST' },
    );
    setItems((prev) =>
      prev.map((item) => (item.id === vocabId ? { ...item, isFavorite: res.isFavorite } : item)),
    );
    if (selected?.id === vocabId) {
      setSelected((prev) => (prev ? { ...prev, isFavorite: res.isFavorite } : null));
    }
  };

  const content = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342]">
            Kamus BISINDO Visual
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Cari kosakata bahasa isyarat Indonesia, pelajari bentuk tangan, dan amati demonstrasi 3D.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kata atau arti..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#DCE8F8] focus:outline-none focus:border-[#1E88E5] text-sm"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            category === 'all'
              ? 'bg-[#1E88E5] text-white'
              : 'bg-white border border-[#DCE8F8] text-[#334155] hover:bg-[#F1F6FE]'
          }`}
        >
          Semua Kategori
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              category === cat.slug
                ? 'bg-[#1E88E5] text-white'
                : 'bg-white border border-[#DCE8F8] text-[#334155] hover:bg-[#F1F6FE]'
            }`}
          >
            {cat.name}
          </button>
        ))}
        {user && (
          <button
            type="button"
            onClick={() => setOnlyFavorites((f) => !f)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              onlyFavorites
                ? 'bg-[#FEF9C3] border border-[#FACC15] text-[#854D0E]'
                : 'bg-white border border-[#DCE8F8] text-[#334155]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Favorit</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Vocabulary List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
          {loading ? (
            <div className="h-48 rounded-2xl bg-white border border-[#DCE8F8] animate-pulse" />
          ) : items.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#DCE8F8] text-center text-sm text-[#64748B]">
              Tidak ada kosakata yang cocok dengan pencarianmu.
            </div>
          ) : (
            items.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-[#EBF4FF] border-[#1E88E5]'
                      : 'bg-white border-[#DCE8F8] hover:border-[#93C5FD]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-extrabold text-base text-[#0F2342]">
                        {item.word}
                      </span>
                      {item.isValidated ? (
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#D97706] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#475569] mt-0.5 line-clamp-1">{item.meaning}</p>
                    <p className="text-[11px] text-[#64748B] mt-1">
                      {item.categoryName || 'Umum'} · {item.difficulty}
                    </p>
                  </div>
                  {item.isFavorite && (
                    <Bookmark className="w-4 h-4 fill-[#FACC15] text-[#CA8A04] shrink-0 mt-1" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Vocabulary Detail + 3D Demo */}
        <div className="lg:col-span-7">
          {selected ? (
            <div className="bg-white border border-[#DCE8F8] rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-[#1E88E5]">
                    {selected.categoryName || 'Kosakata BISINDO'} · {selected.difficulty}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342] mt-0.5">
                    {selected.word}
                  </h2>
                  <p className="text-sm text-[#334155] mt-1">{selected.meaning}</p>
                </div>

                {user && (
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(selected.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                      selected.isFavorite
                        ? 'bg-[#FEF9C3] border-[#FACC15] text-[#854D0E]'
                        : 'bg-white border-[#DCE8F8] text-[#334155] hover:bg-[#F8FBFF]'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${selected.isFavorite ? 'fill-[#FACC15]' : ''}`}
                    />
                    <span>{selected.isFavorite ? 'Tersimpan' : 'Simpan Favorit'}</span>
                  </button>
                )}
              </div>

              <SignAvatar3D
                gesturePreset={selected.gesturePreset}
                isValidated={Boolean(selected.isValidated)}
                validatorName={selected.validatorName}
                assetUrl={selected.assetUrl}
                videoUrl={selected.videoUrl}
                word={selected.word}
                gestureGuide={selected.gestureGuide}
                height={300}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9]">
                  <p className="text-xs font-bold text-[#0F2342] mb-1">Bentuk Tangan & Ekspresi</p>
                  <p className="text-[#475569] leading-relaxed">
                    {selected.handshapeNotes || selected.gestureGuide}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9]">
                  <p className="text-xs font-bold text-[#0F2342] mb-1">Contoh Kalimat</p>
                  <p className="text-[#475569] leading-relaxed">
                    {selected.exampleSentence || `Contoh penggunaan kata "${selected.word}".`}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-10 rounded-3xl bg-white border border-[#DCE8F8] text-center text-sm text-[#64748B]">
              Pilih salah satu kosakata di sebelah kiri untuk melihat detail gerakan BISINDO.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (user) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <PublicHeader />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{content}</main>
    </div>
  );
};
