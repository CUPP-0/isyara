import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Heart, HelpCircle, X, XCircle } from 'lucide-react';
import { OtterMascot3D, type OtterMood } from '../components/mascot/OtterMascot3D';
import { SignAvatar3D } from '../components/lesson/SignAvatar3D';
import { useAuth, type UserStats } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface QuestionOption {
  id: number;
  label: string;
  value: string;
  mediaUrl: string | null;
}

interface QuestionItem {
  id: number;
  questionType: string;
  promptText: string;
  hintText: string;
  sortOrder: number;
  options: QuestionOption[];
  vocabulary: {
    id: number;
    word: string;
    meaning: string;
    gestureGuide: string;
    handshapeNotes: string;
    gesturePreset: string | null;
    assetUrl: string | null;
    videoUrl: string | null;
    isValidated: boolean | null;
    validatorName: string | null;
  } | null;
}

interface LessonSessionData {
  lesson: {
    id: number;
    title: string;
    description: string;
    xpReward: number;
  };
  stats: UserStats;
  questions: QuestionItem[];
}

interface CompletionResult {
  xpEarned: number;
  bonusXp: number;
  totalXpGained: number;
  scorePercent: number;
  correctCount: number;
  wrongCount: number;
  stats: UserStats;
  completedMissions: string[];
  unlockedAchievements: { title: string; xpBonus: number }[];
}

export const LessonPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setStatsLocal, refreshMe } = useAuth();

  const [session, setSession] = useState<LessonSessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [arrangedWords, setArrangedWords] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctAnswer: string;
    hintText?: string;
  } | null>(null);

  const [hearts, setHearts] = useState(5);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [otterMood, setOtterMood] = useState<OtterMood>('idle');
  const [completion, setCompletion] = useState<CompletionResult | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<LessonSessionData>(`/api/lessons/${id}`)
      .then((res) => {
        setSession(res);
        setHearts(res.stats.hearts);
        setStatsLocal(res.stats);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Gagal memuat pelajaran.'),
      )
      .finally(() => setLoading(false));
  }, [id, setStatsLocal]);

  const currentQuestion = session?.questions?.[currentIndex];

  const handleSelectArrangeWord = (word: string) => {
    if (feedback) return;
    if (arrangedWords.includes(word)) {
      const next = arrangedWords.filter((w) => w !== word);
      setArrangedWords(next);
      setSelectedAnswer(next.join(' '));
    } else {
      const next = [...arrangedWords, word];
      setArrangedWords(next);
      setSelectedAnswer(next.join(' '));
    }
  };

  const handleCheck = async () => {
    if (!currentQuestion || !selectedAnswer.trim()) return;
    setChecking(true);
    try {
      const res = await apiFetch<{
        isCorrect: boolean;
        correctAnswer: string;
        hintText: string;
        hearts: number;
        heartsEmpty: boolean;
      }>(`/api/lessons/${id}/check`, {
        method: 'POST',
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answer: selectedAnswer,
        }),
      });

      setFeedback({
        isCorrect: res.isCorrect,
        correctAnswer: res.correctAnswer,
        hintText: res.hintText,
      });
      setHearts(res.hearts);
      if (res.isCorrect) {
        setCorrectCount((c) => c + 1);
        setOtterMood('happy');
      } else {
        setWrongCount((w) => w + 1);
        setOtterMood('sad');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memeriksa jawaban.');
    } finally {
      setChecking(false);
    }
  };

  const handleNext = async () => {
    if (!session) return;
    if (hearts <= 0) {
      return;
    }

    const nextIdx = currentIndex + 1;
    if (nextIdx < session.questions.length) {
      setCurrentIndex(nextIdx);
      setSelectedAnswer('');
      setArrangedWords([]);
      setFeedback(null);
      setShowHint(false);
      setOtterMood('idle');
    } else {
      // Complete lesson via backend transaction
      try {
        const res = await apiFetch<CompletionResult>(`/api/lessons/${id}/complete`, {
          method: 'POST',
          body: JSON.stringify({ correctCount, wrongCount }),
        });
        setCompletion(res);
        setStatsLocal(res.stats);
        setOtterMood('celebrate');
        await refreshMe();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Gagal menyelesaikan pelajaran.');
      }
    }
  };

  const handleRefillHearts = async () => {
    try {
      const res = await apiFetch<{ stats: UserStats }>('/api/stats/refill-hearts', {
        method: 'POST',
      });
      setHearts(res.stats.hearts);
      setStatsLocal(res.stats);
      setFeedback(null);
      setSelectedAnswer('');
      setArrangedWords([]);
      setOtterMood('greet');
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FBFF] flex items-center justify-center p-6">
        <div className="w-full max-w-2xl h-96 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-[#F8FBFF] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#DCE8F8] rounded-3xl p-8 text-center space-y-4">
          <p className="font-bold text-[#B91C1C]">{error || 'Pelajaran tidak ditemukan.'}</p>
          <Link
            to="/learn"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Kembali ke Belajar
          </Link>
        </div>
      </div>
    );
  }

  if (completion) {
    return (
      <div className="min-h-screen bg-[#F8FBFF] flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-xl w-full bg-white border border-[#DCE8F8] rounded-3xl p-6 sm:p-8 text-center space-y-6">
          <div className="bg-[#EBF4FF] rounded-2xl p-2">
            <OtterMascot3D mood="celebrate" height={210} interactive={false} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#0F2342]">
              Pelajaran Selesai!
            </h1>
            <p className="text-sm text-[#475569] mt-1">{session.lesson.title}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-[#FEF9C3] border border-[#FDE047]">
              <p className="font-mono text-2xl font-extrabold text-[#CA8A04] tabular-nums">
                +{completion.totalXpGained}
              </p>
              <p className="text-xs font-bold text-[#854D0E]">Total XP</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC]">
              <p className="font-mono text-2xl font-extrabold text-[#16A34A] tabular-nums">
                {completion.correctCount}
              </p>
              <p className="text-xs font-bold text-[#166534]">Jawaban Benar</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
              <p className="font-mono text-2xl font-extrabold text-[#DC2626] tabular-nums">
                {completion.wrongCount}
              </p>
              <p className="text-xs font-bold text-[#991B1B]">Jawaban Salah</p>
            </div>
          </div>

          {completion.unlockedAchievements.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#EBF4FF] border border-[#BFDBFE] text-left">
              <p className="text-xs font-bold text-[#1E88E5] mb-1">Pencapaian Baru Terbuka</p>
              {completion.unlockedAchievements.map((a) => (
                <p key={a.title} className="text-sm font-bold text-[#0F2342]">
                  {a.title} (+{a.xpBonus} XP)
                </p>
              ))}
            </div>
          )}

          {completion.completedMissions.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] text-left">
              <p className="text-xs font-bold text-[#16A34A] mb-1">Misi Harian Selesai</p>
              <p className="text-sm font-semibold text-[#0F2342]">
                {completion.completedMissions.join(', ')}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/learn')}
            className="w-full py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-extrabold text-base shadow-[0_4px_0_#15803D]"
          >
            Lanjut Belajar
          </button>
        </div>
      </div>
    );
  }

  const totalQ = session.questions.length;
  const progressPct = totalQ > 0 ? Math.round(((currentIndex + (feedback ? 1 : 0)) / totalQ) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F8FBFF] flex flex-col">
      {/* Lesson Top Bar */}
      <header className="bg-white border-b border-[#E2ECF9] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/learn"
          className="p-2 rounded-xl text-[#475569] hover:bg-[#F1F6FE] hover:text-[#0F2342]"
          aria-label="Keluar dari pelajaran"
        >
          <X className="w-5 h-5" />
        </Link>

        <div className="flex-1 max-w-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-[#475569] mb-1 tabular-nums">
            <span>{session.lesson.title}</span>
            <span>
              Soal {currentIndex + 1} dari {totalQ}
            </span>
          </div>
          <div className="h-3 rounded-full bg-[#E2ECF9] overflow-hidden">
            <div
              className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[#DC2626] font-mono font-bold text-sm tabular-nums shrink-0">
          <Heart className="w-5 h-5 fill-[#EF4444]" />
          <span>{hearts}</span>
        </div>
      </header>

      {/* Out of Hearts Modal Overlay */}
      {hearts <= 0 ? (
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#FECACA] rounded-3xl p-6 sm:p-8 text-center space-y-4">
            <OtterMascot3D mood="sad" height={180} interactive={false} />
            <h2 className="font-display text-2xl font-extrabold text-[#0F2342]">
              Hati Belajar Habis
            </h2>
            <p className="text-sm text-[#475569]">
              Jangan khawatir! Pulihkan hatimu sekarang untuk melanjutkan latihan BISINDO.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleRefillHearts}
                className="w-full py-3 rounded-xl bg-[#DC2626] text-white font-bold text-sm"
              >
                Pulihkan 5 Hati Sekarang
              </button>
              <Link
                to="/learn"
                className="w-full py-3 rounded-xl border border-[#DCE8F8] text-[#475569] font-bold text-sm"
              >
                Kembali ke Beranda Belajar
              </Link>
            </div>
          </div>
        </main>
      ) : currentQuestion ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 3D BISINDO Demonstration + Otter Companion */}
          <div className="lg:col-span-6 space-y-4">
            {currentQuestion.vocabulary ? (
              <SignAvatar3D
                gesturePreset={currentQuestion.vocabulary.gesturePreset}
                isValidated={Boolean(currentQuestion.vocabulary.isValidated)}
                validatorName={currentQuestion.vocabulary.validatorName}
                assetUrl={currentQuestion.vocabulary.assetUrl}
                videoUrl={currentQuestion.vocabulary.videoUrl}
                word={
                  currentQuestion.questionType === 'guess_meaning'
                    ? 'Amati Gerakan'
                    : currentQuestion.vocabulary.word
                }
                gestureGuide={
                  currentQuestion.questionType === 'guess_meaning'
                    ? undefined
                    : currentQuestion.vocabulary.gestureGuide
                }
                height={300}
              />
            ) : (
              <div className="rounded-2xl bg-[#EBF4FF] border border-[#CFE2FA] p-4">
                <OtterMascot3D mood={otterMood} height={240} interactive={false} />
              </div>
            )}

            <div className="hidden lg:flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#DCE8F8]">
              <div className="w-24 shrink-0 bg-[#EBF4FF] rounded-xl overflow-hidden">
                <OtterMascot3D mood={otterMood} height={96} interactive={false} />
              </div>
              <div className="text-xs text-[#334155] leading-relaxed">
                <p className="font-bold text-[#0F2342] mb-0.5">Catatan Oli</p>
                <p>
                  {feedback
                    ? feedback.isCorrect
                      ? 'Hebat! Jawabanmu tepat sekali.'
                      : 'Hampir benar! Perhatikan bentuk tangan dan coba periksa catatannya.'
                    : 'Amati posisi telapak, arah jari, dan ekspresi wajah avatar sebelum memilih jawaban.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Question Prompt & Interactive Answer Controls */}
          <div className="lg:col-span-6 bg-white border border-[#DCE8F8] rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#1E88E5]">
              <span>
                {currentQuestion.questionType === 'arrange_words'
                  ? 'Susun Kata'
                  : currentQuestion.questionType === 'guess_meaning'
                    ? 'Tebak Arti Gerakan 3D'
                    : currentQuestion.questionType === 'match_word'
                      ? 'Cocokkan Kosakata'
                      : currentQuestion.questionType === 'choose_illustration'
                        ? 'Pilih Deskripsi Pose'
                        : 'Pilihan Ganda'}
              </span>
              {currentQuestion.hintText && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 text-[#475569] hover:text-[#1E88E5]"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{showHint ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                </button>
              )}
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2342] leading-snug">
              {currentQuestion.promptText}
            </h2>

            {showHint && currentQuestion.hintText && (
              <div className="p-3 rounded-xl bg-[#FEF9C3] border border-[#FDE047] text-xs font-medium text-[#854D0E]">
                {currentQuestion.hintText}
              </div>
            )}

            {/* Answer UI by Type */}
            {currentQuestion.questionType === 'arrange_words' ? (
              <div className="space-y-4">
                <div className="min-h-[60px] p-3.5 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FBFF] flex flex-wrap gap-2 items-center">
                  {arrangedWords.length === 0 ? (
                    <span className="text-xs text-[#64748B]">
                      Ketuk potongan kata di bawah untuk menyusun kalimat...
                    </span>
                  ) : (
                    arrangedWords.map((word) => (
                      <button
                        key={word}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => handleSelectArrangeWord(word)}
                        className="px-3.5 py-2 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
                      >
                        {word}
                      </button>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentQuestion.options.map((opt) => {
                    const used = arrangedWords.includes(opt.value);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={used || Boolean(feedback)}
                        onClick={() => handleSelectArrangeWord(opt.value)}
                        className={`px-4 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                          used
                            ? 'bg-[#E2ECF9] border-[#E2ECF9] text-transparent select-none'
                            : 'bg-white border-[#DCE8F8] hover:border-[#1E88E5] text-[#0F2342]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const selected = selectedAnswer === opt.value;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setSelectedAnswer(opt.value)}
                      className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
                        selected
                          ? 'bg-[#EBF4FF] border-[#1E88E5] text-[#0F2342]'
                          : 'bg-white border-[#DCE8F8] hover:border-[#93C5FD] text-[#334155]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback Banner */}
            {feedback && (
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  feedback.isCorrect
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                }`}
              >
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div className="text-sm">
                  <p className="font-extrabold">
                    {feedback.isCorrect ? 'Benar! Kerja bagus.' : 'Kurang tepat.'}
                  </p>
                  {!feedback.isCorrect && (
                    <p className="mt-0.5">
                      Jawaban benar: <span className="font-bold">{feedback.correctAnswer}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="pt-2">
              {!feedback ? (
                <button
                  type="button"
                  disabled={!selectedAnswer.trim() || checking}
                  onClick={handleCheck}
                  className="w-full py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-extrabold text-base shadow-[0_4px_0_#15803D] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 disabled:shadow-none"
                >
                  {checking ? 'Memeriksa...' : 'Periksa Jawaban'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className={`w-full py-3.5 rounded-2xl text-white font-display font-extrabold text-base transition-all ${
                    feedback.isCorrect
                      ? 'bg-[#22C55E] hover:bg-[#16A34A] shadow-[0_4px_0_#15803D]'
                      : 'bg-[#1E88E5] hover:bg-[#1565C0] shadow-[0_4px_0_#1565C0]'
                  }`}
                >
                  {currentIndex + 1 < totalQ ? 'Lanjut ke Soal Berikutnya' : 'Selesaikan Pelajaran'}
                </button>
              )}
            </div>
          </div>
        </main>
      ) : null}
    </div>
  );
};
