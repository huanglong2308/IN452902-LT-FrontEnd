"use client";

import { useEffect, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Layers, PencilLine, Search } from "lucide-react";
import { PinyinText, ToneLegend } from "@/components/PinyinText";
import { SpeakButton } from "@/components/SpeakButton";
import { StrokeOrderModal } from "@/components/StrokeOrderModal";

export interface VocabularyEntry {
  simplified: string;
  traditional: string;
  pinyin: string;
  pinyinNumeric: string;
  radical: string;
  level: number;
  hsk3Level: number | null;
  hanViet: string;
  meaningVi: string;
  meaningEn: string;
  pos: string;
  classifier: string;
  frequency: number;
}

export interface RadicalItem {
  no: number;
  radical: string;
  variants: string[];
  strokes: number;
  name: string;
  meaning: string;
  pinyin: string;
  count: number;
}

export interface VocabularyStats {
  totalWords: number;
  totalRadicals: number;
  wordsWithVietnamese: number;
  countByLevel: Record<string, number>;
}

interface PagedVocab {
  items: VocabularyEntry[];
  totalCount: number;
  page: number;
  pageSize: number;
}

const LEVEL_COLORS: Record<number, string> = {
  1: "bg-[#f0fdfa] text-[#0f766e] border-[#99f6e4]",
  2: "bg-sky-50 text-sky-700 border-sky-200",
  3: "bg-[#fdf2f0] text-[#b83227] border-[#f2c6c1]",
  4: "bg-amber-50 text-amber-800 border-amber-200",
  5: "bg-indigo-50 text-indigo-700 border-indigo-200",
  6: "bg-stone-900 text-amber-200 border-stone-800",
};

export function DictionaryClient({
  stats,
  radicals,
  initialLevel,
}: {
  stats: VocabularyStats | null;
  radicals: RadicalItem[];
  initialLevel?: number;
}) {
  const [tab, setTab] = useState<"words" | "radicals">("words");
  const [level, setLevel] = useState<number | null>(initialLevel ?? null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PagedVocab>({ items: [], totalCount: 0, page: 1, pageSize: 24 });
  const [loading, setLoading] = useState(false);
  const [radicalSearch, setRadicalSearch] = useState("");
  const [strokeTarget, setStrokeTarget] = useState<VocabularyEntry | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    if (tab !== "words") return;
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", "24");
    if (level !== null) params.set("level", String(level));
    if (debouncedSearch) params.set("search", debouncedSearch);

    fetch(`/api/proxy/vocabulary?${params.toString()}`)
      .then((r) => r.json())
      .then((json: PagedVocab) => {
        if (!cancelled && Array.isArray(json?.items)) {
          setData(json);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tab, level, debouncedSearch, page]);

  const totalPages = Math.max(1, Math.ceil(data.totalCount / (data.pageSize || 24)));

  const filteredRadicals = radicals.filter((r) => {
    const term = radicalSearch.trim().toLowerCase();
    if (!term) return true;
    return (
      r.radical.includes(term) ||
      r.name.toLowerCase().includes(term) ||
      r.meaning.toLowerCase().includes(term) ||
      r.pinyin.toLowerCase().includes(term) ||
      String(r.strokes) === term
    );
  });

  return (
    <div className="space-y-6">
      {/* Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">Tổng từ HSK 1–6</p>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">
            {(stats?.totalWords ?? 4991).toLocaleString("vi-VN")}
          </p>
        </div>
        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">Có nghĩa tiếng Việt</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0f766e]">
            {(stats?.wordsWithVietnamese ?? 4492).toLocaleString("vi-VN")}
          </p>
        </div>
        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">Bộ thủ Khang Hy</p>
          <p className="mt-1 text-2xl font-extrabold text-[#b83227]">{stats?.totalRadicals ?? 214}</p>
        </div>
        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">Bút thuận tương tác</p>
          <p className="mt-1 text-lg font-extrabold text-amber-700">田字格 + Tập viết</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e1d8] pb-3">
        <div className="inline-flex gap-2">
          <button
            type="button"
            onClick={() => setTab("words")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition ${
              tab === "words" ? "bg-[#1c1917] text-white" : "bg-white text-stone-600 ring-1 ring-[#e7e1d8] hover:bg-stone-50"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Từ vựng HSK 1–6
          </button>
          <button
            type="button"
            onClick={() => setTab("radicals")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition ${
              tab === "radicals" ? "bg-[#1c1917] text-white" : "bg-white text-stone-600 ring-1 ring-[#e7e1d8] hover:bg-stone-50"
            }`}
          >
            <Layers className="h-4 w-4" />
            214 Bộ thủ
          </button>
        </div>

        <ToneLegend />
      </div>

      {/* TAB 1: DICTIONARY */}
      {tab === "words" && (
        <div className="space-y-5">
          <div className="paper-card space-y-4 rounded-2xl p-5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3.5 left-4 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tra theo Hán tự (学习), Pinyin không dấu (xue xi), Hán-Việt (học tập), hoặc nghĩa tiếng Việt..."
                className="w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] py-3 pr-4 pl-11 text-sm text-stone-900 outline-none focus:border-[#b83227] focus:bg-white focus:ring-2 focus:ring-[#b83227]/15"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setLevel(null);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    level === null ? "bg-[#b83227] text-white" : "bg-[#f4f0ea] text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  Tất cả
                </button>
                {[1, 2, 3, 4, 5, 6].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => {
                      setLevel(lv);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      level === lv ? "bg-[#b83227] text-white" : "bg-[#f4f0ea] text-stone-600 hover:bg-stone-200"
                    }`}
                  >
                    HSK {lv}
                    {stats?.countByLevel?.[String(lv)] && (
                      <span className="ml-1 opacity-75">({stats.countByLevel[String(lv)]})</span>
                    )}
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-stone-500">
                Tìm thấy <strong className="text-stone-900">{data.totalCount.toLocaleString("vi-VN")}</strong> từ
              </span>
            </div>
          </div>

          {loading ? (
            <div className="paper-card rounded-2xl p-12 text-center text-sm text-stone-500">
              Đang tra từ điển HSK...
            </div>
          ) : data.items.length === 0 ? (
            <div className="paper-card rounded-2xl p-12 text-center text-sm text-stone-500">
              Không tìm thấy từ nào khớp “{debouncedSearch}”. Hãy thử từ khác.
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((w) => (
                <article key={`${w.simplified}-${w.pinyin}-${w.level}`} className="paper-card flex flex-col justify-between rounded-2xl p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${LEVEL_COLORS[w.level] ?? LEVEL_COLORS[1]}`}>
                          HSK {w.level}
                        </span>
                        {w.pos && (
                          <span className="rounded bg-[#f4f0ea] px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                            {w.pos}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setStrokeTarget(w)}
                          title="Xem bút thuận & tập viết"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e7e1d8] bg-white text-stone-600 transition hover:border-[#b83227]/40 hover:bg-[#fdf2f0] hover:text-[#b83227]"
                        >
                          <PencilLine className="h-3.5 w-3.5" />
                        </button>
                        <SpeakButton text={w.simplified} iconOnly />
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2.5">
                      <button
                        type="button"
                        onClick={() => setStrokeTarget(w)}
                        className="hanzi text-3xl font-semibold text-stone-900 hover:text-[#b83227]"
                      >
                        {w.simplified}
                      </button>
                      {w.traditional && w.traditional !== w.simplified && (
                        <span className="hanzi text-sm text-stone-400" title="Chữ phồn thể">
                          ({w.traditional})
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                      <PinyinText text={w.pinyin} className="font-bold" />
                      {w.hanViet && (
                        <span className="font-semibold text-stone-500 uppercase">[{w.hanViet}]</span>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-stone-700">
                      {w.meaningVi || w.meaningEn}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#f0ebe3] pt-2.5 text-[11px] text-stone-400">
                    <span>
                      Bộ: <strong className="hanzi text-stone-600">{w.radical}</strong>
                      {w.classifier && <> · Lượng từ: <span className="hanzi text-stone-600">{w.classifier}</span></>}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStrokeTarget(w)}
                      className="font-semibold text-[#b83227] hover:underline"
                    >
                      Bút thuận
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-[#e7e1d8] bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Trang trước
              </button>
              <span className="text-xs font-semibold text-stone-600">
                Trang <strong>{page}</strong> / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-[#e7e1d8] bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
              >
                Trang sau <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 214 KANGXI RADICALS */}
      {tab === "radicals" && (
        <div className="space-y-4">
          <div className="paper-card rounded-2xl p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={radicalSearch}
                onChange={(e) => setRadicalSearch(e.target.value)}
                placeholder="Tìm bộ thủ theo chữ, tên Hán-Việt (Nhân, Thuỷ, Mộc...), nghĩa tiếng Việt hoặc số nét..."
                className="w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#b83227] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredRadicals.map((r) => (
              <button
                key={r.no}
                type="button"
                onClick={() =>
                  setStrokeTarget({
                    simplified: r.radical,
                    traditional: r.radical,
                    pinyin: r.pinyin,
                    pinyinNumeric: "",
                    radical: r.radical,
                    level: 1,
                    hsk3Level: null,
                    hanViet: r.name,
                    meaningVi: r.meaning,
                    meaningEn: "",
                    pos: `${r.strokes} nét`,
                    classifier: "",
                    frequency: r.no,
                  })
                }
                className="paper-card flex items-start gap-3 rounded-2xl p-4 text-left transition hover:border-[#b83227]/50"
              >
                <span className="tian-zi-ge hanzi flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-2xl font-medium text-stone-900">
                  {r.radical}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-stone-400">#{r.no}</span>
                    <span className="truncate text-sm font-bold text-stone-900">Bộ {r.name}</span>
                  </div>
                  <PinyinText text={r.pinyin} className="block text-xs font-semibold" />
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-500">{r.meaning}</p>
                  <p className="mt-1 text-[10px] font-semibold text-stone-400">{r.strokes} nét</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {strokeTarget && (
        <StrokeOrderModal
          hanzi={strokeTarget.simplified}
          pinyin={strokeTarget.pinyin}
          hanViet={strokeTarget.hanViet}
          meaning={strokeTarget.meaningVi || strokeTarget.meaningEn}
          onClose={() => setStrokeTarget(null)}
        />
      )}
    </div>
  );
}
