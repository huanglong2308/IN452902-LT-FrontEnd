import Link from "next/link";
import { XCircle } from "lucide-react";
import { serverFetchJson } from "@/lib/server-api";
import type { PublicVerification } from "@/lib/schemas";

export default async function VerifyResultPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const data = await serverFetchJson<PublicVerification>(
    `/api/results/verify/${encodeURIComponent(token)}`,
    { cache: "no-store" }
  );

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="paper-card rounded-2xl p-8 text-center">
          <XCircle className="mx-auto h-12 w-12 text-[#b83227]" />
          <h1 className="mt-4 text-xl font-bold text-stone-900">Không tìm thấy phiếu kết quả</h1>
          <p className="mt-2 text-sm text-stone-600">
            Mã xác thực <code className="font-mono text-[#b83227]">{token}</code> không hợp lệ hoặc không tồn tại.
          </p>
          <Link href="/" className="btn-lacquer mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold">
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="cert-frame overflow-hidden rounded-3xl bg-[#fffdfa] p-7">
        <div className="flex items-start justify-between border-b border-[#e7e1d8] pb-5">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#b83227] uppercase">
              Xác thực công khai · 成绩核验
            </p>
            <h1 className="mt-1 text-xl font-extrabold text-stone-900">Phiếu kết quả thi thử HSK</h1>
            <p className={`mt-1 text-xs font-bold ${data.isPassed ? "text-[#0f766e]" : "text-amber-700"}`}>
              {data.isPassed ? "Trạng thái: ĐẠT YÊU CẦU" : "Trạng thái: CHƯA ĐẠT"}
            </p>
          </div>
          <span
            className={`seal-stamp hanzi-serif flex h-14 w-14 shrink-0 -rotate-12 items-center justify-center rounded-full text-xs font-extrabold ${
              data.isPassed ? "!border-[#b83227] !text-[#b83227]" : "!border-amber-700 !text-amber-700"
            }`}
          >
            {data.isPassed ? "合格" : "加油"}
          </span>
        </div>

        <dl className="divide-y divide-[#efeae2] text-sm">
          <div className="flex justify-between py-3.5">
            <dt className="text-stone-500">Thí sinh (đã ẩn bớt)</dt>
            <dd className="font-bold text-stone-900">{data.maskedStudentName}</dd>
          </div>
          <div className="flex justify-between py-3.5">
            <dt className="text-stone-500">Cấp độ</dt>
            <dd className="font-bold text-[#0f766e]">{data.hskLevelName}</dd>
          </div>
          <div className="flex justify-between py-3.5">
            <dt className="text-stone-500">Đề thi</dt>
            <dd className="max-w-[60%] text-right font-bold text-stone-900">{data.examTitle}</dd>
          </div>
          <div className="flex items-baseline justify-between py-3.5">
            <dt className="text-stone-500">Điểm số</dt>
            <dd className="text-2xl font-black text-[#b83227]">
              {data.score} <span className="text-sm font-medium text-stone-400">/ {data.totalScore}</span>
            </dd>
          </div>
          <div className="flex justify-between py-3.5">
            <dt className="text-stone-500">Ngày nộp bài</dt>
            <dd className="font-medium text-stone-800">{new Date(data.submittedAtUtc).toLocaleString("vi-VN")}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3.5">
            <dt className="text-stone-500">Mã xác thực</dt>
            <dd className="break-all text-right font-mono text-xs text-stone-600">{data.verificationToken}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
