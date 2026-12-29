"use client";

import { useEffect, useRef, useState } from "react";
import { PencilLine, Play, RotateCcw, X } from "lucide-react";

interface HanziWriterInstance {
  animateCharacter: (opts?: { onComplete?: () => void }) => void;
  loopCharacterAnimation: () => void;
  quiz: (opts?: { onComplete?: (summary: { totalMistakes: number }) => void }) => void;
  cancelQuiz: () => void;
}

export function StrokeOrderModal({
  hanzi,
  pinyin,
  hanViet,
  meaning,
  onClose,
}: {
  hanzi: string;
  pinyin?: string;
  hanViet?: string;
  meaning?: string;
  onClose: () => void;
}) {
  const chars = Array.from(hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const [selectedChar, setSelectedChar] = useState(chars[0] ?? "");
  const [mode, setMode] = useState<"animate" | "quiz">("animate");
  const [status, setStatus] = useState<string>("");
  const [loadError, setLoadError] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriterInstance | null>(null);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  useEffect(() => {
    if (!selectedChar || !containerRef.current) return;
    let cancelled = false;
    setLoadError(false);
    setStatus("");
    containerRef.current.innerHTML = "";

    import("hanzi-writer")
      .then((mod) => {
        if (cancelled || !containerRef.current) return;
        const HanziWriter = mod.default;
        const writer = HanziWriter.create(containerRef.current, selectedChar, {
          width: 220,
          height: 220,
          padding: 14,
          strokeColor: "#1c1917",
          radicalColor: "#b83227",
          outlineColor: "#e7e1d8",
          drawingColor: "#0f766e",
          drawingWidth: 16,
          showOutline: true,
          strokeAnimationSpeed: 1.1,
          delayBetweenStrokes: 180,
          onLoadCharDataError: () => {
            if (!cancelled) setLoadError(true);
          },
        }) as unknown as HanziWriterInstance;

        writerRef.current = writer;
        if (mode === "animate") {
          writer.animateCharacter();
        } else {
          setStatus("Hãy đồ theo nét mờ trên ô chữ điền 田字格!");
          writer.quiz({
            onComplete: (summary) => {
              if (!cancelled) {
                setStatus(`Hoàn thành! Số nét nhầm: ${summary.totalMistakes}`);
              }
            },
          });
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
      writerRef.current = null;
    };
  }, [selectedChar, mode]);

  function handleReplay() {
    setMode("animate");
    writerRef.current?.animateCharacter();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="paper-card animate-fade-up w-full max-w-md space-y-5 rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#b83227] uppercase">
              Bút thuận &amp; Tập viết · 笔顺
            </p>
            <h2 className="hanzi mt-0.5 text-xl font-extrabold text-stone-900">
              {hanzi} {pinyin && <span className="ml-1 text-sm font-semibold text-[#0f766e]">{pinyin}</span>}
            </h2>
            {(hanViet || meaning) && (
              <p className="mt-0.5 text-xs text-stone-500">
                {hanViet && <strong className="text-stone-700">{hanViet.toUpperCase()}</strong>}
                {hanViet && meaning && " · "}
                {meaning}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e7e1d8] text-stone-500 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Character Selector for multi-char words */}
        {chars.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2">
            {chars.map((c, idx) => (
              <button
                key={`${c}-${idx}`}
                type="button"
                onClick={() => setSelectedChar(c)}
                className={`hanzi h-10 w-10 rounded-xl border text-lg font-bold transition ${
                  selectedChar === c
                    ? "border-[#b83227] bg-[#fdf2f0] text-[#b83227]"
                    : "border-[#e7e1d8] bg-white text-stone-700 hover:border-stone-400"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Tian Zi Ge Stroke Animation Box */}
        <div className="flex flex-col items-center gap-3">
          <div className="tian-zi-ge flex h-[220px] w-[220px] items-center justify-center rounded-2xl">
            {loadError ? (
              <div className="p-4 text-center">
                <p className="hanzi text-6xl text-stone-800">{selectedChar}</p>
                <p className="mt-2 text-[11px] text-stone-500">
                  Cần kết nối mạng để tải dữ liệu nét viết cho chữ này.
                </p>
              </div>
            ) : (
              <div ref={containerRef} />
            )}
          </div>

          {status && (
            <p className="rounded-lg bg-[#f0fdfa] px-3 py-1.5 text-xs font-semibold text-[#0f766e]">
              {status}
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleReplay}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              mode === "animate"
                ? "btn-lacquer"
                : "border border-[#e7e1d8] bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {mode === "animate" ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            Xem bút thuận
          </button>
          <button
            type="button"
            onClick={() => setMode("quiz")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              mode === "quiz"
                ? "btn-jade"
                : "border border-[#e7e1d8] bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            <PencilLine className="h-3.5 w-3.5" />
            Tập viết theo nét
          </button>
        </div>

        <p className="text-center text-[11px] text-stone-400">
          Phần nét màu đỏ son là <strong>bộ thủ</strong> của chữ · Nguồn dữ liệu: hanzi-writer (MIT)
        </p>
      </div>
    </div>
  );
}
