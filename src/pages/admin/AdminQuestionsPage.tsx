import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface QuestionRow {
  id: number;
  lessonTitle: string | null;
  questionType: string;
  promptText: string;
  correctAnswer: string;
}

export const AdminQuestionsPage: React.FC = () => {
  const [items, setItems] = useState<QuestionRow[]>([]);
  const [lessons, setLessons] = useState<{ id: number; title: string }[]>([]);
  const [vocabs, setVocabs] = useState<{ id: number; word: string }[]>([]);

  const [lessonId, setLessonId] = useState<number>(1);
  const [vocabularyId, setVocabularyId] = useState<string>('');
  const [questionType, setQuestionType] = useState('multiple_choice');
  const [promptText, setPromptText] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [optionsText, setOptionsText] = useState('');

  const load = async () => {
    const res = await apiFetch<{
      items: QuestionRow[];
      lessons: { id: number; title: string }[];
      vocabularies: { id: number; word: string }[];
    }>('/api/admin/questions');
    setItems(res.items);
    setLessons(res.lessons);
    setVocabs(res.vocabularies);
    if (res.lessons[0]) setLessonId(res.lessons[0].id);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = optionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await apiFetch('/api/admin/questions', {
      method: 'POST',
      body: JSON.stringify({
        lessonId,
        vocabularyId: vocabularyId ? Number(vocabularyId) : null,
        questionType,
        promptText,
        correctAnswer,
        options,
      }),
    });
    setPromptText('');
    setCorrectAnswer('');
    setOptionsText('');
    await load();
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/admin/questions/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Kelola Bank Soal">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5"
        >
          <h2 className="font-display font-bold text-base">Tambah Soal Baru</h2>
          <select
            value={lessonId}
            onChange={(e) => setLessonId(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          >
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
          <select
            value={vocabularyId}
            onChange={(e) => setVocabularyId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          >
            <option value="">Tanpa Demonstrasi 3D</option>
            {vocabs.map((v) => (
              <option key={v.id} value={v.id}>
                {v.word}
              </option>
            ))}
          </select>
          <select
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          >
            <option value="multiple_choice">Pilihan Ganda</option>
            <option value="guess_meaning">Tebak Arti Gerakan</option>
            <option value="match_word">Cocokkan Kata</option>
            <option value="choose_illustration">Pilih Ilustrasi/Pose</option>
            <option value="arrange_words">Susun Kata</option>
            <option value="recognize_vocab">Kenali Kosakata</option>
          </select>
          <textarea
            required
            placeholder="Pertanyaan soal"
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Jawaban benar"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Pilihan jawaban (pisahkan koma)"
            value={optionsText}
            onChange={(e) => setOptionsText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Simpan Soal
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Lesson</th>
                <th className="px-4 py-3">Pertanyaan</th>
                <th className="px-4 py-3">Jawaban</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((q) => (
                <tr key={q.id}>
                  <td className="px-4 py-3 text-xs text-[#64748B]">{q.lessonTitle}</td>
                  <td className="px-4 py-3 text-xs text-[#0F172A] max-w-xs truncate">
                    {q.promptText}
                  </td>
                  <td className="px-4 py-3 font-semibold text-xs text-[#16A34A]">
                    {q.correctAnswer}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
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
