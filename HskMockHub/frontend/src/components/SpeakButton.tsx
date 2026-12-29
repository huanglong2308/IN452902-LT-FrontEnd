"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";

export function SpeakButton({
  text,
  label = "Nghe",
  className = "",
  iconOnly = false,
}: {
  text: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [speaking, setSpeaking] = useState(false);

  function handleSpeak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const clean = text.split("Câu hỏi:")[0].split("Câu này")[0].trim() || text;
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = "zh-CN";
    utterance.rate = 0.85;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleSpeak();
      }}
      title="Phát âm tiếng Trung chuẩn (zh-CN)"
      aria-label="Phát âm tiếng Trung"
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border transition ${
        speaking
          ? "border-[#b83227]/40 bg-[#fdf2f0] text-[#b83227]"
          : "border-[#e7e1d8] bg-white text-stone-600 hover:border-[#b83227]/40 hover:bg-[#fdf2f0] hover:text-[#b83227]"
      } ${iconOnly ? "h-8 w-8 p-0" : "px-2.5 py-1.5 text-xs font-semibold"} ${className}`}
    >
      <Volume2 className={`h-3.5 w-3.5 ${speaking ? "animate-pulse" : ""}`} />
      {!iconOnly && label}
    </button>
  );
}
