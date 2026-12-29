"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  KeyRound,
  Send,
  ShieldCheck,
} from "lucide-react";
import { PinyinText } from "@/components/PinyinText";
import { SpeakButton } from "@/components/SpeakButton";
import type { AttemptSessionView, ExamSession } from "@/lib/schemas";

const SKILL_LABEL: Record<string, string> = {
  Vocabulary: "Từ vựng",
  Grammar: "Ngữ pháp",
  Reading: "Đọc hiểu",
};

export default function ExamPage() {
  const router = useRouter();
  const [accessCode, setAccessCode] = useState("HSK1-DEMO");
  const [openSessions, setOpenSessions] = useState<ExamSession[]>([]);
  const [attempt, setAttempt] = useState<AttemptSessionView | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/proxy/exam-sessions/open")
      .then((r) => (r.ok ? r.json() : []))
      .then((items) => {
        if (Array.isArray(items)) setOpenSessions(items as ExamSession[]);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!attempt) return;
    const deadlineMs = new Date(attempt.deadlineAtUtc).getTime();
    const tick = () => setRemainingSeconds(Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [attempt]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/proxy/attempts/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessCode }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.detail || data?.message || "Không thể vào phòng thi. Kiểm tra mã phòng hoặc khung giờ.");
        return;
      }
      const view = data as AttemptSessionView;
      setAttempt(view);
      setCurrentIndex(0);
      const initial: Record<string, string> = {};
      for (const q of view.questions) {
        if (q.selectedOptionId) initial[q.questionId] = q.selectedOptionId;
      }
      setAnswers(initial);
    } catch {
      setError("Không thể kết nối Backend API.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectOption(questionId: string, selectedOptionId: string) {
    if (!attempt) return;
    setAnswers((prev) => ({ ...prev, [questionId]: selectedOptionId }));
    const res = await fetch(`/api/proxy/attempts/${attempt.attemptId}/answers`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, selectedOptionId }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.detail || data?.message || "Không thể lưu đáp án (có thể đã hết giờ).");
    }
  }

  async function submitAttempt() {
    if (!attempt) return;
    setConfirmOpen(false);
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/proxy/attempts/${attempt.attemptId}/submit`, { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.detail || data?.message || "Nộp bài thất bại.");
        return;
      }
      router.push(`/results/${attempt.attemptId}`);
    } catch {
      setError("Không thể nộp bài do lỗi kết nối.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!attempt) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="cert-frame overflow-hidden rounded-3xl bg-white">
          <div className="grid md:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6 p-8 sm:p-10">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="seal-stamp hanzi-serif rounded px-2 py-0.5 text-xs font-bold">考场</span>
                  <span className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
                    Phòng thi trực tuyến
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-stone-900">Phiếu vào phòng thi thử HSK</h1>
                <p className="text-sm text-stone-600">
                  Nhập mã phòng thi được giảng viên cấp để bắt đầu làm bài tính giờ.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b83227]">
                  {error}
                </div>
              )}

              <form onSubmit={handleJoin} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Mã phòng thi (Access Code)
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-stone-400" />
                    <input
                      type="text"
                      required
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                      placeholder="HSK1-DEMO"
                      className="w-full rounded-xl border border-[#d6cbbd] bg-[#faf8f5] py-3 pr-4 pl-10 font-mono text-sm font-bold tracking-wider text-stone-900 uppercase outline-none focus:border-[#b83227] focus:bg-white focus:ring-2 focus:ring-[#b83227]/15"
                    />
                  </div>
                  <p className="mt-2 text-xs text-stone-500">
                    Bấm chọn nhanh một phòng thi đang mở bên dưới:
                  </p>
                </div>

                {openSessions.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {openSessions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setAccessCode(s.accessCode)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          accessCode === s.accessCode
                            ? "border-[#b83227] bg-[#fdf2f0]"
                            : "border-[#e7e1d8] bg-white hover:border-stone-400"
                        }`}
                      >
                        <p className="font-mono text-xs font-bold text-[#b83227]">{s.accessCode}</p>
                        <p className="mt-0.5 truncate text-[10px] text-stone-500">{s.durationMinutes} phút · {s.maxAttempts} lượt</p>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-lacquer flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"
                >
                  <GraduationCap className="h-4 w-4" />
                  {loading ? "Đang xác thực mã phòng..." : "Bắt đầu làm bài thi"}
                </button>
              </form>
            </div>

            <div className="bg-lattice-dark flex flex-col justify-between bg-[#1c1917] p-8 text-white">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <ShieldCheck className="h-5 w-5" />
                  Quy chế phòng thi
                </div>
                <ul className="space-y-3 text-xs leading-relaxed text-stone-300">
                  {[
                    { code: "QT05", text: "Mã vào phòng chỉ hợp lệ trong khung giờ mở phòng." },
                    { code: "QT06", text: "Giới hạn số lượt làm bài cho mỗi thí sinh." },
                    { code: "QT07", text: "Đồng hồ kiểm soát phía máy chủ; từ chối nộp trễ." },
                    { code: "QT08", text: "Nộp bài xong hệ thống tự chấm và khoá đáp án." },
                  ].map((rule) => (
                    <li key={rule.code} className="flex gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        <strong className="font-mono text-white">{rule.code}:</strong> {rule.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="hanzi-serif mt-6 border-t border-white/10 pt-4 text-center text-sm text-stone-400">
                诚信考试 · 祝你成功
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const mm = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const ss = String(remainingSeconds % 60).padStart(2, "0");
  const answeredCount = Object.keys(answers).length;
  const totalCount = attempt.questions.length;
  const currentQuestion = attempt.questions[currentIndex];
  const progressPercent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-7 sm:px-6">
      <div className="paper-card flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-[#b83227] uppercase">Bài thi chính thức</p>
          <h1 className="text-lg font-extrabold text-stone-900">{attempt.examTitle}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-sm font-bold ${
              remainingSeconds < 120 ? "animate-pulse bg-[#fdf2f0] text-[#b83227] ring-1 ring-[#b83227]/30" : "bg-[#1c1917] text-amber-200"
            }`}
          >
            <Clock className="h-4 w-4" />
            {mm}:{ss}
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={() => (answeredCount < totalCount ? setConfirmOpen(true) : submitAttempt())}
            className="btn-lacquer inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Đang nộp..." : "Nộp bài"}
          </button>
        </div>
      </div>

      {remainingSeconds < 120 && (
        <div className="flex items-center gap-2 rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm font-medium text-[#94251c]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Thời gian sắp hết! Vui lòng nộp bài trước khi đồng hồ về 00:00.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b83227]">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_275px]">
        <article className="paper-card flex min-h-[390px] flex-col justify-between space-y-6 rounded-2xl p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-md bg-[#f4f0ea] px-2.5 py-1 text-xs font-bold text-stone-700">
                Câu {currentQuestion.orderIndex}/{totalCount} · {SKILL_LABEL[currentQuestion.skill] ?? currentQuestion.skill} · {currentQuestion.points} điểm
              </span>
              <SpeakButton text={currentQuestion.hanziPrompt} label="Nghe" />
            </div>

            <h2 className="hanzi-serif pt-2 text-3xl font-semibold leading-snug text-stone-900">
              {currentQuestion.hanziPrompt}
            </h2>
            {currentQuestion.pinyin && (
              <PinyinText text={currentQuestion.pinyin} className="block text-base font-bold" />
            )}

            <div className="grid gap-3 pt-4 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const active = answers[currentQuestion.questionId] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.questionId, opt.id)}
                    className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-medium transition ${
                      active
                        ? "border-[#b83227] bg-[#fdf2f0] text-[#7a1d15]"
                        : "border-[#e7e1d8] bg-[#faf8f5] text-stone-800 hover:border-stone-400 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        active ? "bg-[#b83227] text-white" : "bg-white text-stone-600 ring-1 ring-[#e7e1d8]"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="hanzi">{opt.content}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#f0ebe3] pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#e7e1d8] bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Câu trước
            </button>
            <button
              type="button"
              disabled={currentIndex >= totalCount - 1}
              onClick={() => setCurrentIndex((prev) => Math.min(totalCount - 1, prev + 1))}
              className="inline-flex items-center gap-1 rounded-xl bg-[#1c1917] px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-40"
            >
              Câu tiếp <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </article>

        <aside className="paper-card h-fit space-y-4 rounded-2xl p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-stone-900">Phiếu trả lời</h2>
              <p className="text-xs text-stone-500">Đã chọn {answeredCount}/{totalCount} câu</p>
            </div>
            <span className="text-xs font-bold text-[#0f766e]">{progressPercent}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#f4f0ea]">
            <div className="h-full rounded-full bg-[#0f766e] transition-all" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {attempt.questions.map((q, idx) => {
              const isDone = Boolean(answers[q.questionId]);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex h-10 items-center justify-center rounded-lg text-xs font-bold transition ${
                    isCurrent
                      ? "bg-[#1c1917] text-white"
                      : isDone
                        ? "bg-[#f0fdfa] text-[#0f766e] ring-1 ring-[#99f6e4]"
                        : "bg-[#f4f0ea] text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {q.orderIndex}
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-xs">
          <div className="paper-card w-full max-w-sm space-y-4 rounded-2xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-stone-900">Xác nhận nộp bài?</h3>
            <p className="text-sm text-stone-600">
              Bạn mới trả lời <strong>{answeredCount}/{totalCount}</strong> câu. Nộp xong sẽ không sửa lại được đáp án.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-[#e7e1d8] px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Quay lại
              </button>
              <button type="button" onClick={submitAttempt} className="btn-lacquer rounded-xl px-4 py-2 text-sm font-bold">
                Vẫn nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
