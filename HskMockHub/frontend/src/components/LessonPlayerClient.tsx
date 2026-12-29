"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Palette,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { PinyinText, ToneLegend } from "@/components/PinyinText";
import { SpeakButton } from "@/components/SpeakButton";
import { StrokeOrderModal } from "@/components/StrokeOrderModal";
import { TianZiGe } from "@/components/TianZiGe";
import { CURRICULUM_UNITS, type CurriculumUnit } from "@/data/curriculum";
import { markUnitCompleted } from "@/lib/progress";

type Stage =
  | { kind: "dialogue" }
  | { kind: "vocabulary" }
  | { kind: "grammar" }
  | { kind: "exercise"; index: number }
  | { kind: "done" };

const STEP_LABELS = ["Hội thoại", "Từ vựng", "Ngữ pháp", "Luyện tập"];

export function LessonPlayerClient({ unit }: { unit: CurriculumUnit }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ kind: "dialogue" });
  const [showPinyin, setShowPinyin] = useState(true);
  const [toneColors, setToneColors] = useState(true);
  const [showVi, setShowVi] = useState(true);

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [pickedTokens, setPickedTokens] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [strokeVocab, setStrokeVocab] = useState<{ hanzi: string; pinyin: string; meaning: string } | null>(null);

  const totalSteps = 3 + unit.exercises.length;
  const activeTabIndex =
    stage.kind === "dialogue" ? 0 : stage.kind === "vocabulary" ? 1 : stage.kind === "grammar" ? 2 : 3;
  const currentStepNumber =
    stage.kind === "dialogue"
      ? 1
      : stage.kind === "vocabulary"
        ? 2
        : stage.kind === "grammar"
          ? 3
          : stage.kind === "exercise"
            ? 4 + stage.index
            : totalSteps;
  const progressPercent = stage.kind === "done" ? 100 : Math.round((currentStepNumber / totalSteps) * 100);

  const nextUnit = useMemo(() => {
    const idx = CURRICULUM_UNITS.findIndex((u) => u.id === unit.id);
    return idx >= 0 && idx < CURRICULUM_UNITS.length - 1 ? CURRICULUM_UNITS[idx + 1] : null;
  }, [unit.id]);

  function resetExerciseState() {
    setSelectedChoice(null);
    setPickedTokens([]);
    setChecked(false);
    setIsCorrect(false);
  }

  function speakAllDialogue() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = unit.dialogue.map((d) => d.hanzi).join(" ");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  }

  function handleCheckExercise() {
    if (stage.kind !== "exercise") return;
    const ex = unit.exercises[stage.index];
    let ok = false;

    if (ex.type === "choice") {
      if (selectedChoice === null) return;
      ok = selectedChoice === ex.correctIndex;
    } else {
      if (pickedTokens.length !== ex.tokens.length) return;
      const assembled = pickedTokens.map((i) => ex.tokens[i]);
      ok = assembled.every((tok, idx) => tok === ex.correctOrder[idx]);
    }

    setIsCorrect(ok);
    setChecked(true);
    if (ok) setCorrectCount((prev) => prev + 1);
  }

  function handleNext() {
    if (stage.kind === "dialogue") {
      setStage({ kind: "vocabulary" });
    } else if (stage.kind === "vocabulary") {
      setStage({ kind: "grammar" });
    } else if (stage.kind === "grammar") {
      resetExerciseState();
      setStage({ kind: "exercise", index: 0 });
    } else if (stage.kind === "exercise") {
      if (stage.index < unit.exercises.length - 1) {
        resetExerciseState();
        setStage({ kind: "exercise", index: stage.index + 1 });
      } else {
        markUnitCompleted(unit.id, unit.xpReward);
        setStage({ kind: "done" });
      }
    }
  }

  if (stage.kind === "done") {
    const accuracy =
      unit.exercises.length > 0 ? Math.round((correctCount / unit.exercises.length) * 100) : 100;

    return (
      <div className="bg-lattice flex min-h-screen flex-col items-center justify-center bg-[#faf8f5] px-4 py-12 text-center">
        <div className="paper-card cert-frame w-full max-w-md space-y-6 rounded-3xl p-8">
          <div className="seal-stamp hanzi-serif mx-auto flex h-20 w-20 -rotate-6 items-center justify-center rounded-full text-2xl font-extrabold">
            完成
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-stone-900">Hoàn thành bài học!</h1>
            <p className="text-sm text-stone-600">
              Bài {unit.unitNumber}: <strong>{unit.title}</strong>{" "}
              <span className="hanzi-serif font-semibold text-[#b83227]">({unit.hanziTitle})</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-amber-200 bg-[#fef9ee] p-4">
              <p className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">Thưởng XP</p>
              <p className="mt-1 text-2xl font-black text-amber-700">+{unit.xpReward}</p>
            </div>
            <div className="rounded-2xl border border-teal-200 bg-[#f0fdfa] p-4">
              <p className="text-[11px] font-bold tracking-wider text-[#0f766e] uppercase">Chính xác</p>
              <p className="mt-1 flex items-center justify-center gap-1 text-2xl font-black text-[#0f766e]">
                <Trophy className="h-5 w-5" /> {accuracy}%
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/"
              className="flex-1 rounded-xl border border-[#e7e1d8] bg-white px-4 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50"
            >
              Về trang chủ
            </Link>
            {nextUnit ? (
              <button
                type="button"
                onClick={() => router.push(`/learn/${nextUnit.id}`)}
                className="btn-lacquer flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold"
              >
                Bài tiếp theo <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/exam"
                className="btn-lacquer flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold"
              >
                Thi thử HSK <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const activeExercise = stage.kind === "exercise" ? unit.exercises[stage.index] : null;
  const canCheck =
    activeExercise?.type === "choice"
      ? selectedChoice !== null
      : activeExercise?.type === "order"
        ? pickedTokens.length === activeExercise.tokens.length
        : false;

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f5]">
      {/* Fixed Scholarly Lesson Header */}
      <header className="sticky top-0 z-30 border-b border-[#e7e1d8] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex h-16 items-center gap-3">
            <Link
              href="/"
              aria-label="Thoát bài học"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e7e1d8] text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
            >
              <X className="h-4 w-4" />
            </Link>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-bold text-stone-800">
                  HSK {unit.levelNumber} · Bài {unit.unitNumber}: {unit.title}
                </span>
                <span className="shrink-0 font-bold text-[#b83227]">{progressPercent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                <div
                  className="h-full rounded-full bg-[#b83227] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setToneColors((prev) => !prev)}
              title="Bật/tắt màu thanh điệu Pinyin"
              className={`hidden h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition sm:inline-flex ${
                toneColors
                  ? "border-teal-200 bg-[#f0fdfa] text-[#0f766e]"
                  : "border-[#e7e1d8] bg-white text-stone-500"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Thanh điệu
            </button>

            <button
              type="button"
              onClick={() => setShowPinyin((prev) => !prev)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                showPinyin
                  ? "border-[#b83227]/30 bg-[#fdf2f0] text-[#b83227]"
                  : "border-[#e7e1d8] bg-white text-stone-500"
              }`}
            >
              {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Pinyin</span>
            </button>

            <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[#fef9ee] px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200/80 md:inline-flex">
              <Sparkles className="h-3.5 w-3.5" /> +{unit.xpReward}
            </span>
          </div>

          <div className="flex gap-1 pb-2.5">
            {STEP_LABELS.map((label, idx) => (
              <div
                key={label}
                className={`flex-1 rounded-md py-1 text-center text-[11px] font-bold transition ${
                  idx === activeTabIndex
                    ? "bg-[#fdf2f0] text-[#b83227]"
                    : idx < activeTabIndex
                      ? "text-[#0f766e]"
                      : "text-stone-400"
                }`}
              >
                {idx + 1}. {label}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="animate-fade-up mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-32 sm:px-6">
        {/* STEP 1: DIALOGUE */}
        {stage.kind === "dialogue" && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
                  Bước 1 · Hội thoại mẫu (对话)
                </p>
                <h1 className="text-2xl font-extrabold text-stone-900">{unit.title}</h1>
                <p className="hanzi-serif text-lg font-semibold text-stone-600">{unit.hanziTitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowVi((prev) => !prev)}
                  className="rounded-lg border border-[#e7e1d8] bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  {showVi ? "Ẩn dịch Việt" : "Hiện dịch Việt"}
                </button>
                <button
                  type="button"
                  onClick={speakAllDialogue}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1c1917] px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Nghe cả đoạn
                </button>
              </div>
            </div>

            <div className="paper-card space-y-4 rounded-2xl p-6 sm:p-8">
              {unit.dialogue.map((line, i) => {
                const isA = line.speaker === "A";
                return (
                  <div key={i} className={`flex items-start gap-3 ${isA ? "" : "flex-row-reverse"}`}>
                    <div
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        isA ? "bg-[#b83227]" : "bg-[#0f766e]"
                      }`}
                    >
                      {line.name.charAt(0)}
                    </div>
                    <div
                      className={`min-w-[210px] max-w-[84%] rounded-2xl border px-4 py-3.5 ${
                        isA
                          ? "rounded-tl-sm border-[#f2d2ce] bg-[#fdf7f6]"
                          : "rounded-tr-sm border-[#ccebe6] bg-[#f4fbfa]"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-4">
                        <span className="text-[11px] font-bold text-stone-500">{line.name}</span>
                        <SpeakButton
                          text={line.hanzi}
                          iconOnly
                          className="!h-7 !w-7 !border-transparent !bg-transparent hover:!bg-white"
                        />
                      </div>
                      <p className="hanzi text-xl font-medium leading-relaxed text-stone-900">{line.hanzi}</p>
                      {showPinyin && (
                        <PinyinText
                          text={line.pinyin}
                          colored={toneColors}
                          className="mt-1 block text-xs font-semibold"
                        />
                      )}
                      {showVi && <p className="mt-1 text-xs text-stone-600">{line.vi}</p>}
                    </div>
                  </div>
                );
              })}
            </div>

            {showPinyin && toneColors && <ToneLegend className="justify-center" />}
          </section>
        )}

        {/* STEP 2: VOCABULARY WITH TIAN ZI GE (田字格) */}
        {stage.kind === "vocabulary" && (
          <section className="space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-wider text-[#0f766e] uppercase">
                Bước 2 · Từ vựng trọng tâm (生词)
              </p>
              <h1 className="text-2xl font-extrabold text-stone-900">
                {unit.vocabulary.length} từ mới kèm ô chữ điền 田字格
              </h1>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {unit.vocabulary.map((v) => (
                <div key={v.hanzi} className="paper-card flex flex-col justify-between rounded-2xl p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-md bg-[#f4f0ea] px-2 py-0.5 text-[11px] font-semibold text-stone-600">
                        {v.partOfSpeech}
                      </span>
                      <SpeakButton text={v.hanzi} iconOnly />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {Array.from(v.hanzi).map((ch, idx) => (
                        <button
                          key={`${v.hanzi}-${idx}`}
                          type="button"
                          title={`Xem bút thuận chữ ${ch}`}
                          onClick={() => setStrokeVocab({ hanzi: v.hanzi, pinyin: v.pinyin, meaning: v.vi })}
                          className="transition hover:scale-105"
                        >
                          <TianZiGe char={ch} size="sm" />
                        </button>
                      ))}
                    </div>

                    {showPinyin && (
                      <PinyinText
                        text={v.pinyin}
                        colored={toneColors}
                        className="mt-2.5 block text-sm font-bold"
                      />
                    )}
                    <p className="mt-1 text-base font-bold text-stone-900">{v.vi}</p>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#efeae2] bg-[#faf8f5] p-3 text-xs leading-relaxed">
                    <p className="hanzi font-medium text-stone-900">{v.exampleHanzi}</p>
                    {showPinyin && (
                      <PinyinText text={v.examplePinyin} colored={toneColors} className="block font-medium" />
                    )}
                    <p className="mt-0.5 text-stone-500">{v.exampleVi}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 3: GRAMMAR */}
        {stage.kind === "grammar" && (
          <section className="space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-wider text-amber-700 uppercase">
                Bước 3 · Điểm ngữ pháp (语法)
              </p>
              <h1 className="text-2xl font-extrabold text-stone-900">{unit.grammar.title}</h1>
            </div>

            <div className="paper-card space-y-6 rounded-2xl p-6 sm:p-8">
              <div className="rounded-xl border border-[#b83227]/25 bg-[#fdf2f0] p-5 text-center">
                <p className="text-[11px] font-bold tracking-wider text-[#b83227] uppercase">Cấu trúc câu (句型)</p>
                <p className="hanzi-serif mt-2 text-2xl font-bold text-stone-900">{unit.grammar.pattern}</p>
              </div>

              <p className="text-sm leading-relaxed text-stone-700">{unit.grammar.explanation}</p>

              <div className="space-y-1.5 rounded-xl border border-[#e7e1d8] bg-[#faf8f5] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">Ví dụ minh hoạ</span>
                  <SpeakButton text={unit.grammar.exampleHanzi} label="Nghe" />
                </div>
                <p className="hanzi pt-1 text-xl font-medium text-stone-900">{unit.grammar.exampleHanzi}</p>
                {showPinyin && (
                  <PinyinText text={unit.grammar.examplePinyin} colored={toneColors} className="block text-sm font-semibold" />
                )}
                <p className="text-sm text-stone-600">{unit.grammar.exampleVi}</p>
              </div>
            </div>
          </section>
        )}

        {/* STEP 4+: EXERCISES */}
        {stage.kind === "exercise" && activeExercise && (
          <section className="space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
                Bài tập {stage.index + 1} / {unit.exercises.length}
              </p>
              <h1 className="text-2xl font-extrabold text-stone-900">{activeExercise.prompt}</h1>
            </div>

            {activeExercise.type === "choice" ? (
              <div className="paper-card space-y-6 rounded-2xl p-6 sm:p-8">
                {activeExercise.hanzi && (
                  <div className="flex flex-col items-center gap-2 py-2 text-center">
                    <p className="hanzi-serif text-4xl font-semibold text-stone-900">{activeExercise.hanzi}</p>
                    {showPinyin && activeExercise.pinyin && (
                      <PinyinText text={activeExercise.pinyin} colored={toneColors} className="text-base font-bold" />
                    )}
                    <SpeakButton text={activeExercise.hanzi} label="Nghe" className="mt-1" />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  {activeExercise.options.map((opt, idx) => {
                    const isPicked = selectedChoice === idx;
                    let cls = "border-[#e7e1d8] bg-white text-stone-800 hover:border-stone-400";
                    let badgeCls = "bg-[#f4f0ea] text-stone-600";
                    if (checked) {
                      if (idx === activeExercise.correctIndex) {
                        cls = "border-[#0f766e] bg-[#f0fdfa] text-[#115e59]";
                        badgeCls = "bg-[#0f766e] text-white";
                      } else if (isPicked) {
                        cls = "border-[#b83227] bg-[#fdf2f0] text-[#7a1d15]";
                        badgeCls = "bg-[#b83227] text-white";
                      } else {
                        cls = "border-stone-100 bg-stone-50 text-stone-400";
                      }
                    } else if (isPicked) {
                      cls = "border-[#1c1917] bg-[#faf8f5] text-stone-900";
                      badgeCls = "bg-[#1c1917] text-white";
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={checked}
                        onClick={() => setSelectedChoice(idx)}
                        className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition ${cls}`}
                      >
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${badgeCls}`}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="hanzi">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="paper-card space-y-6 rounded-2xl p-6 sm:p-8">
                <div className="rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-4 py-3 text-sm font-semibold text-stone-800">
                  Nghĩa tiếng Việt: “{activeExercise.viMeaning}”
                </div>

                <div className="min-h-[82px] rounded-xl border-2 border-dashed border-[#d6cbbd] bg-[#fffdfa] p-3">
                  {pickedTokens.length === 0 ? (
                    <p className="py-4 text-center text-xs font-medium text-stone-400">
                      Bấm các mảnh chữ Hán bên dưới để ghép thành câu đúng
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {pickedTokens.map((tokenIdx) => (
                        <button
                          key={tokenIdx}
                          type="button"
                          disabled={checked}
                          onClick={() => setPickedTokens((prev) => prev.filter((i) => i !== tokenIdx))}
                          className="hanzi rounded-xl border-2 border-[#b83227]/60 bg-white px-4 py-2 text-lg font-medium text-stone-900 shadow-xs transition hover:bg-[#fdf2f0]"
                        >
                          {activeExercise.tokens[tokenIdx]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  {activeExercise.tokens.map((tok, tokenIdx) => {
                    const used = pickedTokens.includes(tokenIdx);
                    return (
                      <button
                        key={tokenIdx}
                        type="button"
                        disabled={checked || used}
                        onClick={() => setPickedTokens((prev) => [...prev, tokenIdx])}
                        className={`hanzi rounded-xl border-2 px-4 py-2.5 text-lg font-medium transition ${
                          used
                            ? "border-stone-200 bg-stone-100 text-stone-300"
                            : "border-[#e7e1d8] bg-white text-stone-800 shadow-xs hover:border-[#b83227]"
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>

                {!checked && pickedTokens.length > 0 && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setPickedTokens([])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-900"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Xếp lại
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Fixed Feedback Footer Bar */}
      <footer
        className={`fixed right-0 bottom-0 left-0 z-30 border-t transition-colors ${
          checked
            ? isCorrect
              ? "border-teal-200 bg-[#f0fdfa]"
              : "border-[#f2c6c1] bg-[#fdf2f0]"
            : "border-[#e7e1d8] bg-white"
        }`}
      >
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0 flex-1">
            {checked && activeExercise ? (
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e]" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#b83227]" />
                )}
                <div className="space-y-0.5 text-sm">
                  <p className={`font-extrabold ${isCorrect ? "text-[#0f766e]" : "text-[#b83227]"}`}>
                    {isCorrect ? "Chính xác!" : "Chưa đúng"}
                  </p>
                  {activeExercise.type === "order" && !isCorrect && (
                    <p className="hanzi text-xs font-bold text-[#94251c]">
                      Đáp án: {activeExercise.correctOrder.join(" ")}
                    </p>
                  )}
                  <p className={`text-xs ${isCorrect ? "text-[#115e59]" : "text-[#7a1d15]"}`}>
                    {activeExercise.explanation}
                  </p>
                </div>
              </div>
            ) : (
              <p className="hidden text-xs font-medium text-stone-400 sm:block">
                {stage.kind === "dialogue" && "Bấm biểu tượng loa để nghe phát âm tiếng Trung từng câu."}
                {stage.kind === "vocabulary" && "Nhớ quan sát cấu trúc chữ Hán trong ô điền 田字格."}
                {stage.kind === "grammar" && "Nắm mẫu câu rồi chuyển sang bài tập áp dụng."}
                {stage.kind === "exercise" && "Chọn đáp án để kiểm tra kết quả."}
              </p>
            )}
          </div>

          {stage.kind === "exercise" && !checked ? (
            <button
              type="button"
              disabled={!canCheck}
              onClick={handleCheckExercise}
              className="btn-lacquer w-full rounded-xl px-8 py-3 text-sm font-bold sm:w-auto"
            >
              Kiểm tra
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-8 py-3 text-sm font-bold text-white transition sm:w-auto ${
                checked && !isCorrect
                  ? "bg-[#b83227] hover:bg-[#94251c]"
                  : "btn-jade"
              }`}
            >
              {stage.kind === "exercise" && stage.index === unit.exercises.length - 1
                ? "Hoàn thành"
                : "Tiếp tục"}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>

      {strokeVocab && (
        <StrokeOrderModal
          hanzi={strokeVocab.hanzi}
          pinyin={strokeVocab.pinyin}
          meaning={strokeVocab.meaning}
          onClose={() => setStrokeVocab(null)}
        />
      )}
    </div>
  );
}
