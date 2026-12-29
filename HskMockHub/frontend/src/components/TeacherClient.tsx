"use client";

import { useState } from "react";
import { BookOpen, CalendarPlus, FileCheck2, PlusCircle, Rocket, Search, Trash2 } from "lucide-react";
import { PinyinText } from "@/components/PinyinText";
import type { ExamSession, HskLevel, QuestionDto } from "@/lib/schemas";

export interface TeacherExamDto {
  id: string;
  title: string;
  hskLevelId: string;
  durationMinutes: number;
  passScore: number;
  totalScore: number;
  status: string;
  questions: { questionId: string; orderIndex: number; points: number }[];
}

const SKILL_LABEL: Record<string, string> = {
  Vocabulary: "Từ vựng",
  Grammar: "Ngữ pháp",
  Reading: "Đọc hiểu",
};

export function TeacherClient({
  levels,
  initialQuestions,
  initialExams,
  initialSessions,
}: {
  levels: HskLevel[];
  initialQuestions: QuestionDto[];
  initialExams: TeacherExamDto[];
  initialSessions: ExamSession[];
}) {
  const [tab, setTab] = useState<"questions" | "exams" | "sessions">("questions");
  const [questions, setQuestions] = useState<QuestionDto[]>(initialQuestions);
  const [exams, setExams] = useState<TeacherExamDto[]>(initialExams);
  const [sessions, setSessions] = useState<ExamSession[]>(initialSessions);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [hskLevelId, setHskLevelId] = useState(levels[0]?.id ?? "");
  const [skill, setSkill] = useState<"Vocabulary" | "Grammar" | "Reading">("Vocabulary");
  const [hanziPrompt, setHanziPrompt] = useState("");
  const [pinyin, setPinyin] = useState("");
  const [explanation, setExplanation] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [opt4, setOpt4] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const [examTitle, setExamTitle] = useState("");
  const [examLevelId, setExamLevelId] = useState(levels[0]?.id ?? "");
  const [examDuration, setExamDuration] = useState(20);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  const [sessionExamId, setSessionExamId] = useState(initialExams.find((e) => e.status !== "Draft")?.id ?? "");
  const [sessionCode, setSessionCode] = useState("HSK1-NEW");
  const [sessionHours, setSessionHours] = useState(48);
  const [sessionMaxAttempts, setSessionMaxAttempts] = useState(3);

  function notifySuccess(msg: string) {
    setError(null);
    setMessage(msg);
  }

  function notifyError(msg: string) {
    setMessage(null);
    setError(msg);
  }

  async function handleCreateQuestion(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const optionsRaw = [opt1, opt2, opt3, opt4]
      .map((content, idx) => ({ content: content.trim(), isCorrect: idx === correctIndex }))
      .filter((o) => o.content.length > 0);

    try {
      const res = await fetch("/api/proxy/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hskLevelId, skill, hanziPrompt, pinyin, explanation, options: optionsRaw }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notifyError(data?.detail || data?.message || "Không thể thêm câu hỏi.");
        return;
      }

      setQuestions((prev) => [data as QuestionDto, ...prev]);
      setHanziPrompt("");
      setPinyin("");
      setExplanation("");
      setOpt1("");
      setOpt2("");
      setOpt3("");
      setOpt4("");
      setCorrectIndex(0);
      notifySuccess("Đã thêm câu hỏi mới vào ngân hàng HSK!");
    } catch {
      notifyError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQuestion(id: string) {
    const res = await fetch(`/api/proxy/questions/${id}`, { method: "DELETE" });
    if (!res.ok) {
      notifyError("Không thể ẩn câu hỏi này.");
      return;
    }
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    notifySuccess("Đã ẩn câu hỏi khỏi ngân hàng.");
  }

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    if (selectedQuestionIds.length === 0) {
      notifyError("Hãy chọn ít nhất 1 câu hỏi cho đề thi (QT03).");
      return;
    }

    const res = await fetch("/api/proxy/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: examTitle,
        hskLevelId: examLevelId,
        durationMinutes: examDuration,
        passScore: Math.max(10, Math.round(selectedQuestionIds.length * 10 * 0.6)),
        questions: selectedQuestionIds.map((id) => ({ questionId: id, points: 10 })),
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      notifyError(data?.detail || data?.message || "Không thể tạo đề thi.");
      return;
    }

    setExams((prev) => [data as TeacherExamDto, ...prev]);
    setExamTitle("");
    setSelectedQuestionIds([]);
    notifySuccess("Đã tạo đề thi nháp (Draft). Nhấn Phát hành để mở phòng thi!");
  }

  async function handlePublishExam(id: string) {
    const res = await fetch(`/api/proxy/exams/${id}/publish`, { method: "POST" });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      notifyError(data?.detail || data?.message || "Không thể phát hành đề thi.");
      return;
    }
    setExams((prev) => prev.map((ex) => (ex.id === id ? (data as TeacherExamDto) : ex)));
    setSessionExamId(id);
    notifySuccess("Đã phát hành đề thi! Bạn có thể tạo mã phòng thi ở tab Phòng thi.");
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    const start = new Date();
    const end = new Date(Date.now() + sessionHours * 60 * 60 * 1000);

    const res = await fetch("/api/proxy/exam-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examId: sessionExamId,
        accessCode: sessionCode,
        startTimeUtc: start.toISOString(),
        endTimeUtc: end.toISOString(),
        maxAttempts: sessionMaxAttempts,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      notifyError(data?.detail || data?.message || "Không thể tạo phòng thi.");
      return;
    }

    setSessions((prev) => [data as ExamSession, ...prev]);
    setSessionCode(`HSK-${Math.floor(100 + Math.random() * 900)}`);
    notifySuccess(`Đã mở phòng thi với mã ${(data as ExamSession).accessCode}!`);
  }

  const filteredQuestions = questions.filter((q) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      q.hanziPrompt.toLowerCase().includes(term) ||
      q.pinyin.toLowerCase().includes(term) ||
      q.skill.toLowerCase().includes(term)
    );
  });

  const openSessionsCount = sessions.filter((s) => s.isOpenNow).length;
  const publishedExams = exams.filter((e) => e.status !== "Draft");
  const inputCls = "w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-3 py-2.5 text-sm outline-none focus:border-[#b83227] focus:bg-white";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="paper-card rounded-2xl p-5">
          <p className="text-xs font-semibold text-stone-500">Tổng câu hỏi HSK</p>
          <p className="mt-1 text-3xl font-extrabold text-stone-900">{questions.length}</p>
        </div>
        <div className="paper-card rounded-2xl p-5">
          <p className="text-xs font-semibold text-stone-500">Tổng đề thi</p>
          <p className="mt-1 text-3xl font-extrabold text-[#0f766e]">{exams.length}</p>
        </div>
        <div className="paper-card rounded-2xl p-5">
          <p className="text-xs font-semibold text-stone-500">Phòng thi đang mở</p>
          <p className="mt-1 text-3xl font-extrabold text-[#b83227]">{openSessionsCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#e7e1d8] pb-3">
        {[
          { id: "questions", label: "Ngân hàng câu hỏi", icon: BookOpen },
          { id: "exams", label: "Đề thi & Phát hành", icon: FileCheck2 },
          { id: "sessions", label: "Phòng thi & Mã vào phòng", icon: CalendarPlus },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id as "questions" | "exams" | "sessions");
                setMessage(null);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[#1c1917] text-white shadow-xs"
                  : "bg-white text-stone-600 ring-1 ring-[#e7e1d8] hover:bg-stone-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {message && (
        <div className="rounded-xl border border-teal-200 bg-[#f0fdfa] px-4 py-3 text-sm font-medium text-[#0f766e]">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm font-medium text-[#b83227]">
          {error}
        </div>
      )}

      {tab === "questions" && (
        <div className="space-y-6">
          <section className="paper-card rounded-2xl p-6">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Thêm câu hỏi HSK mới</h2>
            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-600">Cấp độ HSK</label>
                  <select value={hskLevelId} onChange={(e) => setHskLevelId(e.target.value)} className={`select-clean ${inputCls}`}>
                    {levels.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-600">Kỹ năng</label>
                  <select value={skill} onChange={(e) => setSkill(e.target.value as "Vocabulary" | "Grammar" | "Reading")} className={`select-clean ${inputCls}`}>
                    <option value="Vocabulary">Từ vựng</option>
                    <option value="Grammar">Ngữ pháp</option>
                    <option value="Reading">Đọc hiểu</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-600">Hán tự / Câu hỏi</label>
                  <input required value={hanziPrompt} onChange={(e) => setHanziPrompt(e.target.value)} placeholder="例如：你好" className={`${inputCls} hanzi`} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-600">Pinyin</label>
                  <input value={pinyin} onChange={(e) => setPinyin(e.target.value)} placeholder="nǐ hǎo" className={inputCls} />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Giải thích</label>
                <input value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Giải nghĩa ngắn gọn cho học viên..." className={inputCls} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { val: opt1, set: setOpt1, idx: 0, label: "Đáp án A" },
                  { val: opt2, set: setOpt2, idx: 1, label: "Đáp án B" },
                  { val: opt3, set: setOpt3, idx: 2, label: "Đáp án C" },
                  { val: opt4, set: setOpt4, idx: 3, label: "Đáp án D" },
                ].map((o) => (
                  <div key={o.idx} className="flex items-center gap-2">
                    <input type="radio" name="correctOption" checked={correctIndex === o.idx} onChange={() => setCorrectIndex(o.idx)} aria-label={`${o.label} đúng`} className="accent-[#b83227]" />
                    <input required={o.idx < 2} value={o.val} onChange={(e) => o.set(e.target.value)} placeholder={`${o.label}${o.idx < 2 ? " *" : ""}`} className={`${inputCls} py-2`} />
                  </div>
                ))}
              </div>

              <button type="submit" disabled={saving} className="btn-lacquer inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold">
                <PlusCircle className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Thêm câu hỏi"}
              </button>
            </form>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-stone-900">Danh sách câu hỏi ({filteredQuestions.length})</h2>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm Hán tự, Pinyin..." className="w-full rounded-xl border border-[#e7e1d8] bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-[#b83227]" />
              </div>
            </div>

            <div className="paper-card overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e7e1d8] bg-[#f4f0ea]/70 text-xs font-bold text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Kỹ năng</th>
                    <th className="px-4 py-3">Câu hỏi (Hán tự)</th>
                    <th className="px-4 py-3">Pinyin</th>
                    <th className="px-4 py-3">Đáp án</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebe3]">
                  {filteredQuestions.map((q) => (
                    <tr key={q.id} className="hover:bg-[#faf8f5]">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#f4f0ea] px-2 py-0.5 text-xs font-semibold text-stone-700">
                          {SKILL_LABEL[q.skill] ?? q.skill}
                        </span>
                      </td>
                      <td className="hanzi px-4 py-3 font-medium text-stone-900">{q.hanziPrompt}</td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        <PinyinText text={q.pinyin} />
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600">{q.options.length}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => handleDeleteQuestion(q.id)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#b83227] hover:bg-[#fdf2f0]">
                          <Trash2 className="h-3.5 w-3.5" /> Ẩn
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === "exams" && (
        <div className="space-y-6">
          <section className="paper-card rounded-2xl p-6">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Tạo đề thi thử mới</h2>
            <form onSubmit={handleCreateExam} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-600">Tên đề thi</label>
                  <input required value={examTitle} onChange={(e) => setExamTitle(e.target.value)} placeholder="Ví dụ: Đề thi thử HSK 1 — Số 02" className={inputCls} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-600">Thời gian (phút)</label>
                  <input type="number" min={1} max={180} value={examDuration} onChange={(e) => setExamDuration(Number(e.target.value))} className={inputCls} />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Cấp độ HSK</label>
                <select value={examLevelId} onChange={(e) => setExamLevelId(e.target.value)} className={`select-clean ${inputCls} sm:w-64`}>
                  {levels.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-stone-600">Chọn câu hỏi đưa vào đề (đã chọn: {selectedQuestionIds.length})</p>
                <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-[#e7e1d8] bg-[#faf8f5] p-3">
                  {questions.map((q) => {
                    const checked = selectedQuestionIds.includes(q.id);
                    return (
                      <label key={q.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-white px-3 py-2 text-xs hover:bg-[#fdf2f0]/50">
                        <input
                          type="checkbox"
                          checked={checked}
                          className="accent-[#b83227]"
                          onChange={() =>
                            setSelectedQuestionIds((prev) =>
                              checked ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                            )
                          }
                        />
                        <span className="rounded bg-[#f4f0ea] px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                          {SKILL_LABEL[q.skill] ?? q.skill}
                        </span>
                        <span className="hanzi truncate font-medium text-stone-900">{q.hanziPrompt}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className="btn-jade inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold">
                <PlusCircle className="h-4 w-4" /> Tạo đề nháp (Draft)
              </button>
            </form>
          </section>

          <section className="grid gap-3 md:grid-cols-2">
            {exams.map((ex) => (
              <div key={ex.id} className="paper-card space-y-2 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-stone-900">{ex.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ex.status === "Locked"
                        ? "bg-[#1c1917] text-amber-200"
                        : ex.status === "Published"
                          ? "bg-[#f0fdfa] text-[#0f766e]"
                          : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {ex.status}
                  </span>
                </div>
                <p className="text-xs text-stone-600">
                  {ex.questions.length} câu · {ex.durationMinutes} phút · Điểm đạt: {ex.passScore}/{ex.totalScore}
                </p>
                {ex.status === "Draft" && (
                  <button type="button" onClick={() => handlePublishExam(ex.id)} className="btn-lacquer mt-2 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold">
                    <Rocket className="h-3.5 w-3.5" /> Phát hành đề thi
                  </button>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === "sessions" && (
        <div className="space-y-6">
          <section className="paper-card rounded-2xl p-6">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Mở phòng thi mới</h2>
            <form onSubmit={handleCreateSession} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-600">Đề thi đã phát hành</label>
                <select required value={sessionExamId} onChange={(e) => setSessionExamId(e.target.value)} className={`select-clean ${inputCls}`}>
                  {publishedExams.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Mã vào phòng</label>
                <input required value={sessionCode} onChange={(e) => setSessionCode(e.target.value.toUpperCase())} className={`${inputCls} font-mono uppercase`} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Số lượt tối đa</label>
                <input type="number" min={1} max={20} value={sessionMaxAttempts} onChange={(e) => setSessionMaxAttempts(Number(e.target.value))} className={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Thời gian mở (giờ)</label>
                <input type="number" min={1} max={720} value={sessionHours} onChange={(e) => setSessionHours(Number(e.target.value))} className={inputCls} />
              </div>
              <div className="flex items-end">
                <button type="submit" className="btn-lacquer w-full rounded-xl px-4 py-2.5 text-sm font-bold">
                  Tạo mã phòng thi
                </button>
              </div>
            </form>
          </section>

          <section className="grid gap-3 md:grid-cols-2">
            {sessions.map((s) => (
              <div key={s.id} className="paper-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-stone-900">{s.examTitle}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      s.isOpenNow ? "bg-[#f0fdfa] text-[#0f766e]" : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {s.isOpenNow ? "Đang mở" : "Đã đóng"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-stone-600">
                  Mã phòng: <code className="rounded bg-[#fdf2f0] px-2 py-0.5 font-mono font-bold text-[#b83227]">{s.accessCode}</code>
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {s.durationMinutes} phút · Tối đa {s.maxAttempts} lượt · Đóng: {new Date(s.endTimeUtc).toLocaleString("vi-VN")}
                </p>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
