import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, XCircle } from "lucide-react";
import { serverFetchJson } from "@/lib/server-api";
import type { AttemptSummary } from "@/lib/schemas";

export default async function AttemptsPage() {
  const attempts = (await serverFetchJson<AttemptSummary[]>("/api/attempts/me", { requireAuth: true })) ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-9 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">Kết quả cá nhân</p>
          <h1 className="text-2xl font-extrabold text-stone-900">Lịch sử thi thử HSK</h1>
          <p className="text-sm text-stone-600">Xem lại điểm số, đáp án giải thích và mã QR xác thực.</p>
        </div>
        <Link href="/exam" className="btn-lacquer rounded-xl px-4 py-2.5 text-sm font-bold">
          Vào phòng thi mới
        </Link>
      </div>

      {attempts.length === 0 ? (
        <div className="paper-card rounded-2xl p-12 text-center text-sm text-stone-500">
          Bạn chưa có lượt thi nào. Hãy thử mã phòng{" "}
          <code className="rounded bg-[#fdf2f0] px-1.5 py-0.5 font-mono font-bold text-[#b83227]">HSK1-DEMO</code>.
        </div>
      ) : (
        <div className="space-y-3">
          {attempts.map((a) => (
            <div key={a.attemptId} className="paper-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-stone-900">{a.examTitle}</h2>
                  {a.status === "Graded" ? (
                    a.isPassed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f0fdfa] px-2.5 py-0.5 text-xs font-bold text-[#0f766e]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Đạt (合格)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fef9ee] px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        <XCircle className="h-3.5 w-3.5" /> Chưa đạt
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                      <Clock className="h-3.5 w-3.5" /> {a.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500">
                  Bắt đầu: {new Date(a.startedAtUtc).toLocaleString("vi-VN")}
                  {a.submittedAtUtc && ` · Nộp: ${new Date(a.submittedAtUtc).toLocaleString("vi-VN")}`}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {a.status === "Graded" && (
                  <span className="text-lg font-extrabold text-[#b83227]">
                    {a.score}/{a.totalScore}
                  </span>
                )}
                {a.status === "Graded" && (
                  <Link
                    href={`/results/${a.attemptId}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e7e1d8] bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                  >
                    Xem phiếu điểm <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
