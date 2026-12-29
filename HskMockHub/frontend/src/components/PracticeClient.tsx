"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Flame,
  Layers,
  ListChecks,
  Palette,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { PinyinText, ToneLegend } from "@/components/PinyinText";
import { SpeakButton } from "@/components/SpeakButton";
import { TianZiGe } from "@/components/TianZiGe";
import type { HskLevel, PracticeQuestion } from "@/lib/schemas";

const SKILL_LABEL: Record<string, string> = {
  Vocabulary: "Từ vựng",
  Grammar: "Ngữ pháp",
  Reading: "Đọc hiểu",
};

const SKILL_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "Vocabulary", label: "Từ vựng" },
  { value: "Grammar", label: "Ngữ pháp" },
  { value: "Reading", label: "Đọc hiểu" },
];

export function PracticeClient({
  levels,
  initialLevelId,
  initialMode = "quiz",
}: {
  levels: HskLevel[];
  initialLevelId?: string;
  initialMode?: "quiz" | "flashcard";
}) {
  const [mode, setMode] = useState<"quiz" | "flashcard">(initialMode);
  const [levelId, setLevelId] = useState(initialLevelId ?? "");
  const [skill, setSkill] = useState("");
  const [showPinyin, setShowPinyin] = useState(true);
  const [toneColors, setToneColors] = useState(true);
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [selectedMap, setSelectedMap] = useState<Record<string, string>>({});
  const [streak, setStreak] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadQuestions() {
    setLoading(true);
    setError(null);
    setSelectedMap({});
    setStreak(0);
    setCardIndex(0);
    setFlipped(false);

    const params = new URLSearchParams();
    params.set("limit", "20");
    params.set("includePinyin", String(showPinyin));
    if (levelId) params.set("hskLevelId", levelId);
    if (skill) params.set("skill", skill);

    try {
      const res = await fetch(`/api/proxy/practice/questions?${params.toString()}`);
      if (!res.ok) {
        setError("Chưa tải được câu hỏi ôn luyện. Hãy đảm bảo Backend API đang chạy.");
        return;
      }
      const data = (await res.json()) as PracticeQuestion[];
      setQuestions(data);
    } catch {
      setError("Không thể kết nối Backend API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId, skill, showPinyin]);

  // Keyboard shortcuts for flashcards (Space = flip, Left/Right = navigate)
  useEffect(() => {
    if (mode !== "flashcard" || questions.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((p) => !p);
      } else if (e.code === "ArrowRight") {
        setCardIndex((p) => Math.min(questions.length - 1, p + 1));
        setFlipped(false);
      } else if (e.code === "ArrowLeft") {
        setCardIndex((p) => Math.max(0, p - 1));
        setFlipped(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, questions.length]);

  function handleAnswer(q: PracticeQuestion, optionId: string, isCorrect: boolean) {
    if (selectedMap[q.id]) return;
    setSelectedMap((prev) => ({ ...prev, [q.id]: optionId }));
    setStreak((prev) => (isCorrect ? prev + 1 : 0));
  }

  const answeredCount = Object.keys(selectedMap).length;
  const correctCount = questions.reduce((acc, q) => {
    const picked = selectedMap[q.id];
    const correctOpt = q.options.find((o) => o.isCorrect);
    return acc + (picked && correctOpt && picked === correctOpt.id ? 1 : 0);
  }, 0);
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progressPercent = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const activeCard = questions[cardIndex];
  const activeCardAnswer = activeCard?.options.find((o) => o.isCorrect);
  const activeCardIsShortWord = activeCard && Array.from(activeCard.hanziPrompt).length <= 4;
  const splitPrompt = (raw: string) => {
    const markerIdx = raw.search(/Câu hỏi:|Câu này/);
    if (markerIdx === -1) return { main: raw, sub: null as string | null };
    return { main: raw.slice(0, markerIdx).trim(), sub: raw.slice(markerIdx).trim() };
  };
  const activePromptParts = activeCard ? splitPrompt(activeCard.hanziPrompt) : null;

  return (
    <div className="space-y-6">
      <div className="paper-card space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-[#e7e1d8] bg-[#f4f0ea] p-1">
            <button
              type="button"
              onClick={() => setMode("quiz")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                mode === "quiz" ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <ListChecks className="h-4 w-4 text-[#b83227]" />
              Trắc nghiệm
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("flashcard");
                setFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                mode === "flashcard" ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Layers className="h-4 w-4 text-[#b83227]" />
              Flashcard 田字格
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setToneColors((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                toneColors
                  ? "border-teal-200 bg-[#f0fdfa] text-[#0f766e]"
                  : "border-[#e7e1d8] bg-white text-stone-600"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Thanh điệu
            </button>
            <button
              type="button"
              onClick={() => setShowPinyin((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showPinyin
                  ? "border-[#b83227]/30 bg-[#fdf2f0] text-[#b83227]"
                  : "border-[#e7e1d8] bg-white text-stone-600"
              }`}
            >
              {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {showPinyin ? "Hiện Pinyin" : "Ẩn Pinyin"}
            </button>
            <button
              type="button"
              onClick={loadQuestions}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1c1917] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Trộn lại
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#f0ebe3] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold text-stone-400 uppercase">Cấp độ:</span>
            <button
              type="button"
              onClick={() => setLevelId("")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                levelId === "" ? "bg-[#b83227] text-white" : "bg-[#f4f0ea] text-stone-600 hover:bg-stone-200"
              }`}
            >
              Tất cả
            </button>
            {levels.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLevelId(l.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  levelId === l.id ? "bg-[#b83227] text-white" : "bg-[#f4f0ea] text-stone-600 hover:bg-stone-200"
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold text-stone-400 uppercase">Kỹ năng:</span>
            {SKILL_OPTIONS.map((s) => (
              <button
                key={s.value || "all"}
                type="button"
                onClick={() => setSkill(s.value)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  skill === s.value ? "bg-[#1c1917] text-white" : "bg-[#f4f0ea] text-stone-600 hover:bg-stone-200"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {showPinyin && toneColors && (
          <div className="border-t border-[#f0ebe3] pt-3">
            <ToneLegend />
          </div>
        )}

        {mode === "quiz" && questions.length > 0 && (
          <div className="space-y-2 border-t border-[#f0ebe3] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-semibold text-stone-700">Đã làm: {answeredCount}/{questions.length}</span>
                <span className="font-semibold text-[#0f766e]">Đúng: {correctCount} ({accuracy}%)</span>
                {streak > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fef9ee] px-2.5 py-0.5 font-bold text-amber-700 ring-1 ring-amber-200">
                    <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    Chuỗi {streak}
                  </span>
                )}
              </div>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMap({});
                    setStreak(0);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-stone-500 hover:text-stone-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Làm lại
                </button>
              )}
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#f4f0ea]">
              <div
                className="h-full rounded-full bg-[#0f766e] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b83227]">
          {error}
        </div>
      )}

      {!loading && !error && questions.length === 0 && (
        <div className="paper-card rounded-2xl p-12 text-center text-sm text-stone-500">
          Chưa có câu hỏi nào khớp bộ lọc hiện tại. Hãy chọn cấp độ khác (HSK 1–3).
        </div>
      )}

      {/* FLASHCARD WITH TIAN ZI GE */}
      {mode === "flashcard" && activeCard && (
        <div className="mx-auto max-w-xl space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Thẻ {cardIndex + 1} / {questions.length}</span>
            <span>Nhấn thẻ hoặc phím Space để lật · ← / → để chuyển</span>
          </div>

          <div className="perspective-1000 h-[360px] cursor-pointer" onClick={() => setFlipped((prev) => !prev)}>
            <div className={`preserve-3d relative h-full w-full ${flipped ? "rotate-y-180" : ""}`}>
              {/* Front */}
              <div className="paper-card backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl p-7">
                <div className="flex items-center justify-between">
                  <span className="seal-stamp rounded px-2 py-0.5 text-[11px] font-bold">
                    {SKILL_LABEL[activeCard.skill] ?? activeCard.skill}
                  </span>
                  <SpeakButton text={activeCard.hanziPrompt} label="Nghe" />
                </div>

                <div className="flex flex-col items-center gap-3 px-2 text-center">
                  {activeCardIsShortWord ? (
                    <div className="flex flex-wrap justify-center gap-2.5">
                      {Array.from(activeCard.hanziPrompt).map((ch, i) => (
                        <TianZiGe key={`${activeCard.id}-${i}`} char={ch} size="lg" />
                      ))}
                    </div>
                  ) : (
                    <>
                      <p
                        className={`hanzi font-medium leading-relaxed text-stone-900 ${
                          Array.from(activePromptParts?.main ?? "").length > 16
                            ? "text-xl sm:text-2xl"
                            : "text-2xl sm:text-3xl"
                        }`}
                      >
                        {activePromptParts?.main}
                      </p>
                      {activePromptParts?.sub && (
                        <p className="rounded-lg bg-[#f4f0ea] px-3 py-1.5 text-xs font-semibold text-stone-700">
                          {activePromptParts.sub}
                        </p>
                      )}
                    </>
                  )}
                  {activeCard.pinyin && (
                    <PinyinText text={activeCard.pinyin} colored={toneColors} className="text-sm font-bold sm:text-base" />
                  )}
                </div>

                <p className="text-center text-xs font-medium text-stone-400">
                  Bấm để xem nghĩa &amp; giải thích
                </p>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-stone-800 bg-[#1c1917] p-8 text-white shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="rounded border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                    Đáp án đúng
                  </span>
                  <SpeakButton
                    text={activeCard.hanziPrompt}
                    label="Nghe lại"
                    className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20"
                  />
                </div>

                <div className="space-y-3 text-center">
                  <p className="text-3xl font-extrabold text-amber-200">{activeCardAnswer?.content ?? "—"}</p>
                  <p className="text-sm leading-relaxed text-stone-300">
                    {activeCard.explanation || "Không có ghi chú thêm."}
                  </p>
                </div>

                <p className="text-center text-xs text-stone-500">Bấm để quay lại mặt trước</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={cardIndex === 0}
              onClick={() => {
                setCardIndex((prev) => Math.max(0, prev - 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e1d8] bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Thẻ trước
            </button>
            <button
              type="button"
              disabled={cardIndex >= questions.length - 1}
              onClick={() => {
                setCardIndex((prev) => Math.min(questions.length - 1, prev + 1));
                setFlipped(false);
              }}
              className="btn-lacquer inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              Thẻ tiếp <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === "quiz" && (
        <div className="space-y-4">
          {questions.map((q, index) => {
            const pickedId = selectedMap[q.id];
            const answered = Boolean(pickedId);

            return (
              <article key={q.id} className="paper-card space-y-4 rounded-2xl p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-block rounded-md bg-[#f4f0ea] px-2.5 py-0.5 text-[11px] font-bold text-stone-700">
                      Câu {index + 1} · {SKILL_LABEL[q.skill] ?? q.skill}
                    </span>
                    <h2 className="hanzi-serif pt-1.5 text-2xl font-semibold leading-snug text-stone-900">
                      {q.hanziPrompt}
                    </h2>
                    {q.pinyin && (
                      <PinyinText text={q.pinyin} colored={toneColors} className="block text-sm font-semibold" />
                    )}
                  </div>
                  <SpeakButton text={q.hanziPrompt} label="Nghe" />
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = pickedId === opt.id;
                    const label = String.fromCharCode(65 + optIdx);
                    let cls = "border-[#e7e1d8] bg-[#faf8f5] text-stone-800 hover:border-stone-400 hover:bg-white";
                    let keyCls = "bg-white text-stone-600 border border-[#e7e1d8]";
                    if (answered) {
                      if (opt.isCorrect) {
                        cls = "border-[#0f766e] bg-[#f0fdfa] text-[#115e59]";
                        keyCls = "bg-[#0f766e] text-white border-[#0f766e]";
                      } else if (isPicked) {
                        cls = "border-[#b83227] bg-[#fdf2f0] text-[#7a1d15]";
                        keyCls = "bg-[#b83227] text-white border-[#b83227]";
                      } else {
                        cls = "border-stone-100 bg-stone-50 text-stone-400";
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswer(q, opt.id, opt.isCorrect)}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${cls}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${keyCls}`}>
                            {label}
                          </span>
                          <span className="hanzi">{opt.content}</span>
                        </span>
                        {answered && opt.isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0f766e]" />}
                        {answered && isPicked && !opt.isCorrect && <XCircle className="h-4 w-4 shrink-0 text-[#b83227]" />}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-4 py-3 text-xs leading-relaxed text-stone-700">
                    <strong className="text-stone-900">Giải thích:</strong> {q.explanation || "Không có ghi chú thêm."}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
