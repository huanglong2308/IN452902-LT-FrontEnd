"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { PinyinText } from "@/components/PinyinText";
import { SpeakButton } from "@/components/SpeakButton";
import { TianZiGe } from "@/components/TianZiGe";

const FEATURED_WORDS = [
  {
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    level: "HSK 1",
    hanViet: "Nễ hảo",
    meaning: "Xin chào",
    example: "你好，我是越南人。",
    examplePinyin: "Nǐ hǎo, wǒ shì Yuènán rén.",
    exampleVi: "Xin chào, tôi là người Việt Nam.",
  },
  {
    hanzi: "谢谢",
    pinyin: "xiè xie",
    level: "HSK 1",
    hanViet: "Tạ tạ",
    meaning: "Cảm ơn",
    example: "谢谢你的帮助！",
    examplePinyin: "Xièxie nǐ de bāngzhù!",
    exampleVi: "Cảm ơn sự giúp đỡ của bạn!",
  },
  {
    hanzi: "学习",
    pinyin: "xué xí",
    level: "HSK 1",
    hanViet: "Học tập",
    meaning: "Học tập",
    example: "我每天学习中文。",
    examplePinyin: "Wǒ měitiān xuéxí Zhōngwén.",
    exampleVi: "Tôi học tiếng Trung mỗi ngày.",
  },
  {
    hanzi: "加油",
    pinyin: "jiā yóu",
    level: "HSK 3",
    hanViet: "Gia du",
    meaning: "Cố lên!",
    example: "考试加油，你可以的！",
    examplePinyin: "Kǎoshì jiāyóu, nǐ kěyǐ de!",
    exampleVi: "Cố lên nhé, bạn làm được mà!",
  },
];

export function HeroInteractiveCard() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const word = FEATURED_WORDS[index];
  const chars = Array.from(word.hanzi);

  function selectWord(nextIdx: number) {
    setIndex(nextIdx);
    setFlipped(false);
  }

  return (
    <div className="mx-auto w-full max-w-sm space-y-3">
      {/* Interactive 3D Word Card */}
      <div
        className="perspective-1000 h-[310px] cursor-pointer"
        onClick={() => setFlipped((prev) => !prev)}
      >
        <div className={`preserve-3d relative h-full w-full ${flipped ? "rotate-y-180" : ""}`}>
          {/* Front Face */}
          <div className="paper-card backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="seal-stamp rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider">
                  {word.level}
                </span>
                <span className="text-[11px] font-semibold text-stone-400">Thẻ từ hôm nay</span>
              </div>
              <SpeakButton text={word.hanzi} iconOnly />
            </div>

            <div className="flex flex-col items-center gap-3 py-2">
              <div className="flex items-center gap-2.5">
                {chars.map((c, idx) => (
                  <TianZiGe key={`${word.hanzi}-${idx}`} char={c} size="md" />
                ))}
              </div>
              <PinyinText text={word.pinyin} className="text-xl font-bold tracking-wide" />
              <p className="text-xs font-medium text-stone-400">Âm Hán Việt: <span className="text-stone-600">{word.hanViet}</span></p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#b83227]">
              <RotateCw className="h-3 w-3" />
              Bấm vào thẻ để xem nghĩa &amp; ví dụ
            </div>
          </div>

          {/* Back Face */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-[#8c231a] bg-[#1c1917] p-6 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <span className="rounded border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-300">
                {word.level} · NGHĨA TIẾNG VIỆT
              </span>
              <SpeakButton
                text={word.example}
                label="Ví dụ"
                className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20"
              />
            </div>

            <div className="space-y-3 text-center">
              <p className="text-3xl font-extrabold text-amber-200">{word.meaning}</p>
              <p className="text-xs text-stone-400">Hán Việt: {word.hanViet}</p>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left text-xs">
                <p className="text-base font-medium text-white hanzi">{word.example}</p>
                <p className="mt-1 text-emerald-300">{word.examplePinyin}</p>
                <p className="mt-0.5 text-stone-300">{word.exampleVi}</p>
              </div>
            </div>

            <p className="text-center text-[11px] text-stone-400">Bấm để lật lại mặt trước</p>
          </div>
        </div>
      </div>

      {/* Word Switcher Pills */}
      <div className="flex items-center justify-center gap-1.5">
        {FEATURED_WORDS.map((w, idx) => (
          <button
            key={w.hanzi}
            type="button"
            onClick={() => selectWord(idx)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition hanzi ${
              idx === index
                ? "bg-[#1c1917] text-white shadow-xs"
                : "border border-[#e7e1d8] bg-white text-stone-600 hover:border-[#b83227]/50 hover:text-[#b83227]"
            }`}
          >
            {w.hanzi}
          </button>
        ))}
      </div>
    </div>
  );
}
