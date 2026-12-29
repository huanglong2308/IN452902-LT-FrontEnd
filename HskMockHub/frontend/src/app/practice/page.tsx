import { PracticeClient } from "@/components/PracticeClient";
import { serverFetchJson } from "@/lib/server-api";
import type { HskLevel } from "@/lib/schemas";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ levelId?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const levels = (await serverFetchJson<HskLevel[]>("/api/hsk-levels", { cache: "no-store" })) ?? [];
  const initialMode = params.mode === "flashcard" ? "flashcard" : "quiz";

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-9 sm:px-6">
      <div className="space-y-1">
        <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
          Ngân hàng câu hỏi · 练习题库
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
          Ôn luyện &amp; Flashcard ô chữ điền
        </h1>
        <p className="text-sm text-stone-600">
          Không tính giờ · Lọc theo cấp độ HSK, kỹ năng, ẩn/hiện Pinyin màu thanh điệu và xem giải thích ngay.
        </p>
      </div>
      <PracticeClient levels={levels} initialLevelId={params.levelId} initialMode={initialMode} />
    </div>
  );
}
