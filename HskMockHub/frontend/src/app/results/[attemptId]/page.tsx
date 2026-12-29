import Link from "next/link";
import { CheckCircle2, QrCode, XCircle } from "lucide-react";
import { PinyinText } from "@/components/PinyinText";
import { ResultActions } from "@/components/ResultActions";
import { SpeakButton } from "@/components/SpeakButton";
import { serverFetchJson } from "@/lib/server-api";
import type { AttemptDetailResult } from "@/lib/schemas";

export default async function ResultDetailPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const result = await serverFetchJson<AttemptDetailResult>(`/api/results/${encodeURIComponent(attemptId)}`, {
    requireAuth: true,
  });

  if (!result) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="paper-card rounded-2xl p-8 text-center">
          <p className="text-sm text-[#b83227]">Không tải được kết quả bài thi này.</p>
          <Link href="/attempts" className="mt-4 inline-block text-sm font-bold text-stone-900 underline">
            Quay lại lịch sử thi
          </Link>
        </div>
      </div>
    );
  }

  const percent = result.totalScore > 0 ? Math.round((result.score / result.totalScore) * 100) : 0;
  const correctItems = result.items.filter((i) => i.isCorrect).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-9 sm:px-6">
      {/* Official HSK Score Report Certificate */}
      <section className="cert-frame relative overflow-hidden rounded-3xl bg-[#fffdfa] p-7 md:p-12">
        <div className="grid gap-8 md:grid-cols-[1fr_240px]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
                HskMockHub · 成绩报告 Score Report
              </span>
              <span className="text-xs text-stone-400">
                {result.submittedAtUtc && new Date(result.submittedAtUtc).toLocaleString("vi-VN")}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">{result.examTitle}</h1>
              <span
                className={`seal-stamp hanzi-serif hidden h-16 w-16 shrink-0 -rotate-12 items-center justify-center rounded-full text-sm font-extrabold sm:flex ${
                  result.isPassed ? "!border-[#b83227] !text-[#b83227]" : "!border-amber-700 !text-amber-700"
                }`}
              >
                {result.isPassed ? "合格" : "加油"}
              </span>
            </div>

            <div className="flex flex-wrap items-end gap-6 pt-1">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-[#b83227]">{result.score}</span>
                <span className="text-xl font-medium text-stone-400">/ {result.totalScore} điểm</span>
              </div>
              <div className="flex gap-3 text-xs text-stone-600">
                <div className="rounded-xl border border-[#e7e1d8] bg-white px-3.5 py-2">
                  <p className="text-stone-400">Tỷ lệ</p>
                  <p className="text-base font-bold text-stone-900">{percent}%</p>
                </div>
                <div className="rounded-xl border border-[#e7e1d8] bg-white px-3.5 py-2">
                  <p className="text-stone-400">Đúng</p>
                  <p className="text-base font-bold text-[#0f766e]">
                    {correctItems}/{result.items.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#e7e1d8] bg-white px-3.5 py-2">
                  <p className="text-stone-400">Kết quả</p>
                  <p className={`text-base font-bold ${result.isPassed ? "text-[#0f766e]" : "text-amber-700"}`}>
                    {result.isPassed ? "ĐẠT" : "CHƯA ĐẠT"}
                  </p>
                </div>
              </div>
            </div>

            <div className="h-2.5 max-w-md overflow-hidden rounded-full bg-[#efeae2]">
              <div
                className={`h-full rounded-full ${result.isPassed ? "bg-[#0f766e]" : "bg-amber-600"}`}
                style={{ width: `${percent}%` }}
              />
            </div>

            {result.verificationToken && (
              <div className="space-y-1">
                <p className="text-xs text-stone-500">
                  Mã xác thực QR:{" "}
                  <code className="rounded bg-[#f4f0ea] px-2 py-0.5 font-mono text-stone-800">
                    {result.verificationToken}
                  </code>
                </p>
                <ResultActions verificationToken={result.verificationToken} />
              </div>
            )}
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e7e1d8] bg-white p-5 text-center">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-stone-700">
              <QrCode className="h-4 w-4 text-[#b83227]" /> Mã QR xác thực
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/proxy/results/${attemptId}/qr`}
              alt="QR xác thực kết quả HSK"
              className="h-44 w-44 rounded-xl border border-[#e7e1d8] bg-white p-1.5"
            />
            <span className="mt-2.5 text-[11px] text-stone-500">Quét để đối chiếu công khai</span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-stone-900">Chi tiết đáp án &amp; giải thích</h2>
        {result.items.map((item, idx) => (
          <article
            key={item.questionId}
            className={`paper-card space-y-3 rounded-2xl p-6 ${
              item.isCorrect ? "!border-[#99f6e4]" : "!border-[#f2c6c1]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-500">Câu {idx + 1}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    item.isCorrect ? "bg-[#f0fdfa] text-[#0f766e]" : "bg-[#fdf2f0] text-[#b83227]"
                  }`}
                >
                  {item.isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {item.isCorrect ? "Chính xác" : "Chưa đúng"}
                </span>
              </div>
              <SpeakButton text={item.hanziPrompt} label="Nghe" className="no-print" />
            </div>

            <p className="hanzi-serif text-2xl font-semibold text-stone-900">{item.hanziPrompt}</p>
            {item.pinyin && <PinyinText text={item.pinyin} className="block text-sm font-semibold" />}
            <p className="rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-4 py-3 text-xs leading-relaxed text-stone-700">
              <strong className="text-stone-900">Giải thích:</strong> {item.explanation || "Không có ghi chú thêm."}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
