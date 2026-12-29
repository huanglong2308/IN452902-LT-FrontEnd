"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { QrCode, Search } from "lucide-react";

export function QrLookupBox({ dark = false }: { dark?: boolean }) {
  const router = useRouter();
  const [token, setToken] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = token.trim();
    if (!cleaned) return;
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <QrCode className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-stone-400" />
        <input
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Nhập mã xác thực trên phiếu điểm QR..."
          className={`w-full rounded-xl border py-2.5 pr-3.5 pl-10 font-mono text-xs outline-none transition ${
            dark
              ? "border-white/15 bg-white/10 text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:bg-white/15"
              : "border-[#e7e1d8] bg-white text-stone-900 placeholder:text-stone-400 focus:border-[#b83227] focus:ring-2 focus:ring-[#b83227]/15"
          }`}
        />
      </div>
      <button
        type="submit"
        className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition ${
          dark
            ? "bg-amber-400 text-stone-950 hover:bg-amber-300"
            : "bg-[#1c1917] text-white hover:bg-stone-800"
        }`}
      >
        <Search className="h-3.5 w-3.5" />
        Tra cứu ngay
      </button>
    </form>
  );
}
