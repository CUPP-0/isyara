import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface VocabRow {
  id: number;
  word: string;
  meaning: string;
  categoryName: string | null;
  animationTitle: string | null;
  isValidated: boolean | null;
  validatorName: string | null;
}

interface AnimationRow {
  id: number;
  code: string;
  title: string;
  gesturePreset: string;
  isValidated: boolean;
}

interface CategoryRow {
  id: number;
  name: string;
}

export const AdminVocabulariesPage: React.FC = () => {
  const [items, setItems] = useState<VocabRow[]>([]);
  const [animations, setAnimations] = useState<AnimationRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);

  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [gestureGuide, setGestureGuide] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [animationId, setAnimationId] = useState<string>('');

  // Animation asset upload form
  const [animCode, setAnimCode] = useState('');
  const [animTitle, setAnimTitle] = useState('');
  const [gesturePreset, setGesturePreset] = useState('halo');
  const [validatorName, setValidatorName] = useState('Tim Pengajar BISINDO ISYARA');
  const [isValidated, setIsValidated] = useState(true);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [savingAnimation, setSavingAnimation] = useState(false);

  const load = async () => {
    const res = await apiFetch<{
      items: VocabRow[];
      animations: AnimationRow[];
      categories: CategoryRow[];
    }>('/api/admin/vocabularies');
    setItems(res.items);
    setAnimations(res.animations);
    setCategories(res.categories);
  };

  useEffect(() => {
    load();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus('Mengunggah...');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiFetch<{ url: string }>('/api/admin/upload', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            dataBase64: reader.result,
          }),
        });
        setUploadedUrl(res.url);
        setUploadStatus(`Berhasil diunggah: ${res.url}`);
      } catch (err: unknown) {
        setUploadStatus(err instanceof Error ? err.message : 'Unggah gagal.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddAnimation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingAnimation) return;

    setSavingAnimation(true);
    setUploadStatus('Menyimpan aset animasi...');

    try {
      const cleanUrl = uploadedUrl.toLowerCase().split('?')[0];
      const isVideo = cleanUrl.endsWith('.mp4') || cleanUrl.endsWith('.webm');
      await apiFetch('/api/admin/animations', {
        method: 'POST',
        body: JSON.stringify({
          code: animCode,
          title: animTitle,
          gesturePreset,
          assetUrl: !isVideo && uploadedUrl ? uploadedUrl : null,
          videoUrl: isVideo && uploadedUrl ? uploadedUrl : null,
          isValidated,
          validatorName,
        }),
      });

      setAnimCode('');
      setAnimTitle('');
      setUploadedUrl('');
      setUploadStatus('Aset animasi berhasil didaftarkan.');
      await load();
    } catch (err: unknown) {
      setUploadStatus(err instanceof Error ? err.message : 'Gagal mendaftarkan aset animasi. Silakan coba lagi.');
    } finally {
      setSavingAnimation(false);
    }
  };

  const handleAddVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/vocabularies', {
      method: 'POST',
      body: JSON.stringify({
        word,
        meaning,
        gestureGuide,
        categoryId: categoryId ? Number(categoryId) : null,
        animationId: animationId ? Number(animationId) : null,
      }),
    });
    setWord('');
    setMeaning('');
    setGestureGuide('');
    await load();
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/admin/vocabularies/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Kosakata, Aset 3D & Video BISINDO">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleAddVocab}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5"
          >
            <h2 className="font-display font-bold text-base">Tambah Kosakata Baru</h2>
            <input
              type="text"
              required
              placeholder="Kosakata (mis. Selamat Pagi)"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <input
              type="text"
              required
              placeholder="Arti kata"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <textarea
              required
              placeholder="Panduan gerakan tangan"
              value={gestureGuide}
              onChange={(e) => setGestureGuide(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            >
              <option value="">Pilih Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={animationId}
              onChange={(e) => setAnimationId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            >
              <option value="">Pilih Aset Animasi Tervalidasi</option>
              {animations.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.isValidated ? 'Tervalidasi' : 'Belum Valid'})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
            >
              Simpan Kosakata
            </button>
          </form>

          <form
            onSubmit={handleAddAnimation}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5"
          >
            <h2 className="font-display font-bold text-base">
              Unggah & Daftarkan Aset 3D / Video
            </h2>
            <input
              type="text"
              required
              placeholder="Kode aset (mis. bisindo_pagi)"
              value={animCode}
              onChange={(e) => setAnimCode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <input
              type="text"
              required
              placeholder="Judul aset demonstrasi"
              value={animTitle}
              onChange={(e) => setAnimTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <select
              value={gesturePreset}
              onChange={(e) => setGesturePreset(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            >
              <option value="unvalidated">Placeholder (Belum Divalidasi)</option>
              <option value="halo">Preset: Halo</option>
              <option value="terima_kasih">Preset: Terima Kasih</option>
              <option value="maaf">Preset: Maaf</option>
              <option value="nama_saya">Preset: Nama Saya</option>
              <option value="senang">Preset: Senang</option>
              <option value="tolong">Preset: Tolong</option>
            </select>
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-[#94A3B8] text-xs font-semibold text-[#334155] cursor-pointer hover:bg-[#F8FAFC]">
              <Upload className="w-4 h-4 text-[#1E88E5]" />
              <span>Unggah Model .GLB/.GLTF atau Video .MP4</span>
              <input
                type="file"
                accept=".glb,.gltf,.mp4,.webm"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {uploadStatus && <p className="text-xs text-[#1E88E5] break-all">{uploadStatus}</p>}
            <input
              type="text"
              placeholder="Nama validator penutur BISINDO"
              value={validatorName}
              onChange={(e) => setValidatorName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[#334155]">
              <input
                type="checkbox"
                checked={isValidated}
                onChange={(e) => setIsValidated(e.target.checked)}
              />
              <span>Sudah divalidasi oleh penutur/pengajar BISINDO</span>
            </label>
            <button
              type="submit"
              disabled={savingAnimation || uploadStatus === 'Mengunggah...'}
              className="w-full py-2.5 rounded-xl bg-[#0F2342] text-white text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {savingAnimation ? 'Mendaftarkan...' : 'Daftarkan Aset Animasi'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Kosakata</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status Animasi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0F172A]">{v.word}</p>
                    <p className="text-xs text-[#64748B] line-clamp-1">{v.meaning}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">{v.categoryName || '-'}</td>
                  <td className="px-4 py-3 text-xs">
                    {v.isValidated ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#D97706]">
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(v.id)}
                      className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
};
