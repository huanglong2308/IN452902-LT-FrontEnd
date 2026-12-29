"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  MessageCircle,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HeroInteractiveCard } from "@/components/HeroInteractiveCard";
import { ToneLegend } from "@/components/PinyinText";
import { QrLookupBox } from "@/components/QrLookupBox";
import { CURRICULUM_UNITS } from "@/data/curriculum";
import { loadProgress, type LearningProgress } from "@/lib/progress";

const HSK_LEVELS = [
  { num: 1, hanzi: "一级", name: "HSK 1", words: "150 từ", skill: "Giao tiếp cơ bản", pass: "120/200", open: true, accent: "text-[#0f766e]", badge: "bg-[#f0fdfa] text-[#0f766e] border-[#99f6e4]" },
  { num: 2, hanzi: "二级", name: "HSK 2", words: "150+ từ", skill: "Sinh hoạt thường ngày", pass: "120/200", open: true, accent: "text-[#0369a1]", badge: "bg-sky-50 text-sky-700 border-sky-200" },
  { num: 3, hanzi: "三级", name: "HSK 3", words: "300+ từ", skill: "Công việc & du lịch", pass: "180/300", open: true, accent: "text-[#b83227]", badge: "bg-[#fdf2f0] text-[#b83227] border-[#f2c6c1]" },
  { num: 4, hanzi: "四级", name: "HSK 4", words: "600+ từ", skill: "Thảo luận tự nhiên", pass: "180/300", open: true, accent: "text-amber-800", badge: "bg-amber-50 text-amber-800 border-amber-200" },
  { num: 5, hanzi: "五级", name: "HSK 5", words: "1.300+ từ", skill: "Đọc báo & thuyết trình", pass: "180/300", open: true, accent: "text-indigo-700", badge: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { num: 6, hanzi: "六级", name: "HSK 6", words: "2.500+ từ", skill: "Thành thạo học thuật", pass: "180/300", open: true, accent: "text-stone-900", badge: "bg-stone-100 text-stone-800 border-stone-300" },
];

export function LearningPathClient() {
  const [activeLevel, setActiveLevel] = useState(1);
  const [progress, setProgress] = useState<LearningProgress>({
    completedUnitIds: [],
    xp: 0,
    streak: 1,
  });

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    sync();
    window.addEventListener("hsk-progress-updated", sync);
    return () => window.removeEventListener("hsk-progress-updated", sync);
  }, []);

  const units = CURRICULUM_UNITS.filter((u) => u.levelNumber === activeLevel);
  const completedCount = units.filter((u) => progress.completedUnitIds.includes(u.id)).length;
  const nextUnit = units.find((u) => !progress.completedUnitIds.includes(u.id)) ?? units[0];

  return (
    <div className="space-y-0">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="bg-lattice relative overflow-hidden border-b border-[#e7e1d8] bg-[#faf8f5]">
        <div className="pointer-events-none absolute -top-12 -right-8 text-[240px] font-bold leading-none text-[#b83227]/[0.035] select-none hanzi-serif">
          中文
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#b83227]/25 bg-white px-3.5 py-1 text-xs font-bold text-[#b83227] shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b83227]" />
              Nền tảng học tiếng Trung &amp; thi thử HSK 1–6
            </div>

            <h1 className="text-3xl leading-[1.18] font-extrabold tracking-tight text-stone-900 sm:text-5xl">
              Học tiếng Trung bài bản.
              <br className="hidden sm:inline" />{" "}
              <span className="text-[#b83227]">Thi thử chuẩn HSK.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-stone-600">
              Rèn Hán tự trong <strong>ô chữ điền 田字格</strong>, học Pinyin phân màu thanh điệu kèm phát âm chuẩn,
              và tham gia phòng thi bấm giờ cấp <strong>phiếu kết quả có mã QR</strong> xác thực công khai.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={nextUnit ? `/learn/${nextUnit.id}` : "/learn/hsk1-u1"}
                className="btn-lacquer inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
              >
                <Play className="h-4 w-4 fill-white" />
                {progress.completedUnitIds.length > 0 ? "Tiếp tục bài học" : "Bắt đầu học miễn phí"}
              </Link>
              <Link
                href="/exam"
                className="inline-flex items-center gap-2 rounded-xl border border-[#d6cbbd] bg-white px-6 py-3 text-sm font-bold text-stone-800 shadow-xs transition hover:border-stone-400 hover:bg-stone-50"
              >
                <GraduationCap className="h-4 w-4 text-[#0f766e]" />
                Vào phòng thi thử
              </Link>
            </div>

            <div className="pt-2">
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                Hệ thống Pinyin màu thanh điệu tích hợp
              </p>
              <ToneLegend />
            </div>
          </div>

          {/* Interactive 3D Chinese Flashcard Showcase */}
          <div className="relative">
            <HeroInteractiveCard />
          </div>
        </div>
      </section>

      {/* 2. TRUST / STATS RIBBON */}
      <section className="border-b border-[#e7e1d8] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-[#e7e1d8] sm:grid-cols-4 sm:divide-y-0">
          {[
            { num: "4.991 từ", label: "Từ điển HSK 1–6 (MIT · có Hán-Việt)" },
            { num: "214 bộ thủ", label: "Bộ thủ Khang Hy tiếng Việt" },
            { num: `${CURRICULUM_UNITS.length} bài học`, label: "Đủ 6 cấp độ HSK 1 → HSK 6" },
            { num: "6 phòng thi", label: "HSK1-DEMO → HSK6-DEMO · QR" },
          ].map((stat) => (
            <div key={stat.num} className="px-5 py-5 text-center sm:text-left">
              <p className="text-lg font-extrabold tracking-tight text-stone-900">{stat.num}</p>
              <p className="mt-0.5 text-xs text-stone-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. HSK LEVEL OVERVIEW GRID */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
              Khung năng lực Hán ngữ
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
              Chọn cấp độ HSK phù hợp với bạn
            </h2>
          </div>
          <Link
            href="/dictionary"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0f766e] hover:underline"
          >
            Tra từ điển 4.991 từ <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HSK_LEVELS.map((lvl) => {
            const isSelected = activeLevel === lvl.num && lvl.open;
            const unitCount = CURRICULUM_UNITS.filter((u) => u.levelNumber === lvl.num).length;

            return (
              <button
                key={lvl.num}
                type="button"
                disabled={!lvl.open}
                onClick={() => {
                  setActiveLevel(lvl.num);
                  document.getElementById("lo-trinh-bai-hoc")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`paper-card group relative overflow-hidden rounded-2xl p-5 text-left transition ${
                  lvl.open
                    ? isSelected
                      ? "!border-[#b83227] ring-1 ring-[#b83227]/30"
                      : "hover:-translate-y-0.5 hover:!border-stone-400"
                    : "cursor-not-allowed opacity-70"
                }`}
              >
                <span className="hanzi-serif pointer-events-none absolute -right-2 -bottom-4 text-7xl font-bold text-stone-100 select-none">
                  {lvl.hanzi}
                </span>

                <div className="relative flex items-center justify-between gap-2">
                  <span className={`text-xl font-extrabold ${lvl.accent}`}>{lvl.name}</span>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${lvl.badge}`}>
                    {!lvl.open && <Lock className="h-3 w-3" />}
                    {lvl.open ? `${unitCount} bài học` : "Sắp mở"}
                  </span>
                </div>

                <p className="relative mt-2 text-sm font-semibold text-stone-800">{lvl.skill}</p>

                <div className="relative mt-4 flex items-center gap-4 text-xs text-stone-500">
                  <span>Từ vựng: <strong className="text-stone-700">{lvl.words}</strong></span>
                  <span>Điểm đạt: <strong className="text-stone-700">{lvl.pass}</strong></span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. STRUCTURED LESSON CURRICULUM */}
      <section id="lo-trinh-bai-hoc" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-14 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-wider text-[#0f766e] uppercase">
              Giáo trình tương tác
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
              Lộ trình bài học HSK {activeLevel}
            </h2>
            <p className="text-sm text-stone-500">
              Đã hoàn thành <strong className="text-stone-800">{completedCount}/{units.length}</strong> bài ở cấp độ này.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#e7e1d8] bg-white p-1">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setActiveLevel(num)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activeLevel === num
                    ? "bg-[#1c1917] text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                HSK {num}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((unit) => {
            const done = progress.completedUnitIds.includes(unit.id);
            const isNext = !done && nextUnit?.id === unit.id;

            return (
              <Link
                key={unit.id}
                href={`/learn/${unit.id}`}
                className={`paper-card group flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-0.5 ${
                  isNext
                    ? "!border-[#b83227]/60 ring-1 ring-[#b83227]/20"
                    : "hover:!border-stone-400"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-stone-400 uppercase">
                      Bài {String(unit.unitNumber).padStart(2, "0")}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f0fdfa] px-2.5 py-0.5 text-[11px] font-bold text-[#0f766e]">
                        <Check className="h-3 w-3 stroke-[3]" /> Đã học
                      </span>
                    ) : isNext ? (
                      <span className="rounded-full bg-[#fdf2f0] px-2.5 py-0.5 text-[11px] font-bold text-[#b83227]">
                        Nên học tiếp
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                        <Sparkles className="h-3 w-3" /> +{unit.xpReward} XP
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="hanzi-serif text-2xl font-bold text-[#b83227]">{unit.hanziTitle}</p>
                    <h3 className="mt-1 text-base font-bold text-stone-900 group-hover:text-[#b83227]">
                      {unit.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-500">{unit.subtitle}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#f0ebe3] pt-4 text-xs text-stone-500">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5" /> {unit.dialogue.length} thoại
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> {unit.vocabulary.length} từ
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {unit.durationMin}p
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-[#b83227]" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. MOCK EXAM SIMULATION & QR VERIFICATION BAND */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="bg-lattice-dark overflow-hidden rounded-3xl border border-stone-800 bg-[#1c1917] text-white shadow-xl">
          <div className="grid items-center gap-8 p-7 sm:p-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Mô phỏng phòng thi thật · Quy tắc QT05 – QT08
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Thi thử HSK bấm giờ &amp; cấp phiếu điểm QR xác thực
              </h2>

              <p className="max-w-xl text-sm leading-relaxed text-stone-300">
                Mã phòng thi chỉ mở đúng khung giờ, giới hạn lượt làm bài, tự động lưu đáp án và từ chối nộp trễ phía máy chủ.
                Mỗi bài thi hoàn thành sinh 1 mã QR riêng để tra cứu công khai.
              </p>

              <div className="grid gap-2.5 text-xs text-stone-200 sm:grid-cols-2">
                {[
                  "Tự chấm điểm & giải thích chi tiết từng câu",
                  "Phiếu trả lời đánh dấu câu đã làm / chưa làm",
                  "Mã vào phòng thử nghiệm: HSK1-DEMO",
                  "Ẩn bớt họ tên thí sinh khi tra cứu QR",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/exam"
                  className="btn-lacquer inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                >
                  <GraduationCap className="h-4 w-4" />
                  Vào phòng thi ngay
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Đăng nhập tài khoản demo
                </Link>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="mb-2 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                  Đã có mã xác thực trên phiếu điểm? Tra cứu công khai tại đây
                </p>
                <QrLookupBox dark />
              </div>
            </div>

            {/* Mini Certificate Preview */}
            <div className="hidden lg:block">
              <div className="mx-auto max-w-xs rotate-1 rounded-2xl border-2 border-[#d6cbbd] bg-[#faf8f5] p-6 text-stone-900 shadow-2xl transition duration-300 hover:rotate-0">
                <div className="flex items-start justify-between border-b border-[#e7e1d8] pb-3.5">
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-[#b83227] uppercase">
                      HskMockHub · Score Report
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold">Phiếu kết quả HSK 1</p>
                  </div>
                  <span className="seal-stamp hanzi-serif flex h-11 w-11 -rotate-12 items-center justify-center rounded-full text-xs font-extrabold">
                    合格
                  </span>
                </div>

                <div className="my-4 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Thí sinh</span>
                    <span className="font-bold">B. H. Nhãn</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Cấp độ</span>
                    <span className="font-bold text-[#0f766e]">HSK 1 (一级)</span>
                  </div>
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-stone-500">Điểm số</span>
                    <span className="text-2xl font-black text-[#b83227]">40<span className="text-sm font-medium text-stone-400">/50</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#e7e1d8] bg-white p-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-800">
                    <QrCode className="h-7 w-7" />
                  </span>
                  <div className="text-[11px] leading-snug">
                    <p className="font-bold text-stone-800">Xác thực bằng mã QR</p>
                    <p className="text-stone-500">Quét để đối chiếu điểm gốc</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
