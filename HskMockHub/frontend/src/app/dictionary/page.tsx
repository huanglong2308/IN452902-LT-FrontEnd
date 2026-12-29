import { DictionaryClient, type RadicalItem, type VocabularyStats } from "@/components/DictionaryClient";
import { serverFetchJson } from "@/lib/server-api";

export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string }>;
}) {
  const params = await searchParams;
  const parsedLevel = params.level ? Number(params.level) : undefined;
  const initialLevel = parsedLevel && parsedLevel >= 1 && parsedLevel <= 6 ? parsedLevel : undefined;

  const [stats, radicals] = await Promise.all([
    serverFetchJson<VocabularyStats>("/api/vocabulary/stats", { cache: "no-store" }),
    serverFetchJson<RadicalItem[]>("/api/vocabulary/radicals", { cache: "no-store" }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-9 sm:px-6">
      <div className="space-y-1">
        <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">
          Từ điển &amp; Bộ thủ · 词汇字典
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
          Từ điển HSK 1–6 &amp; 214 Bộ thủ Khang Hy
        </h1>
        <p className="text-sm text-stone-600">
          Tra cứu toàn bộ <strong>4.991 từ vựng HSK 1–6</strong> kèm âm Hán-Việt, nghĩa tiếng Việt, phát âm chuẩn và hoạt hoạ bút thuận trong ô chữ điền 田字格.
        </p>
      </div>
      <DictionaryClient stats={stats} radicals={radicals ?? []} initialLevel={initialLevel} />
    </div>
  );
}
